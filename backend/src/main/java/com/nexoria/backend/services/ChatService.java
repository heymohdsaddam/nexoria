package com.nexoria.backend.services;

import com.nexoria.backend.dto.ChatMessageResponse;
import com.nexoria.backend.dto.ChatSessionResponse;
import com.nexoria.backend.dto.CreateChatSessionRequest;
import com.nexoria.backend.entity.*;
import com.nexoria.backend.exceptions.NotFoundException;
import com.nexoria.backend.repository.ChatMessageRepository;
import com.nexoria.backend.repository.ChatSessionRepository;
import com.nexoria.backend.services.ai.ChatPromptBuilder;
import com.nexoria.backend.services.ai.ChatStreamHandler;
import com.nexoria.backend.services.ai.CitationMapper;
import com.nexoria.backend.services.ai.CodeContextRetriever;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

/**
 * Manages chat sessions and orchestrates the
 * repository-aware RAG chat pipeline.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ChatService {

  private static final int MAX_TITLE_LENGTH = 200;
  private static final int MAX_MESSAGE_LENGTH = 8_000;

  private final ChatSessionRepository chatSessionRepository;
  private final ChatMessageRepository chatMessageRepository;
  private final RepoService repoService;

  private final CodeContextRetriever codeContextRetriever;
  private final ChatPromptBuilder chatPromptBuilder;
  private final ChatStreamHandler chatStreamHandler;
  private final CitationMapper citationMapper;
  private final ChatMessagePersistenceService chatMessagePersistenceService;

  /**
   * Creates a chat session for an indexed repository
   * owned by the authenticated user.
   */
  @Transactional
  public ChatSessionResponse createSession(
      UUID userId,
      CreateChatSessionRequest request) {

    if (request == null || request.repositoryId() == null) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Repository ID is required");
    }

    Repository repo = requireReadyRepository(
        userId,
        request.repositoryId());

    String title = resolveTitle(
        request.title(),
        repo.getFullName());

    ChatSession session = chatSessionRepository.save(
        ChatSession.builder()
            .userId(userId)
            .repositoryId(repo.getId())
            .title(title)
            .build()
    );

    log.debug(
        "Chat session created: sessionId={}, repositoryId={}",
        session.getId(),
        repo.getId());

    return toSessionResponse(session);
  }

  /**
   * Returns chat sessions belonging to the user
   * for the requested repository.
   */
  @Transactional(readOnly = true)
  public List<ChatSessionResponse> listSessions(
      UUID userId,
      UUID repositoryId) {

    repoService.requireOwned(repositoryId, userId);

    return chatSessionRepository
        .findByUserIdAndRepositoryIdOrderByCreatedAtDesc(
            userId,
            repositoryId)
        .stream()
        .map(this::toSessionResponse)
        .toList();
  }

  /**
   * Returns the message history of an owned chat session.
   */
  @Transactional(readOnly = true)
  public List<ChatMessageResponse> getMessages(
      UUID userId,
      UUID sessionId) {

    ChatSession session = requireSession(userId, sessionId);

    repoService.requireOwned(
        session.getRepositoryId(),
        userId);

    return chatMessageRepository
        .findBySessionIdOrderByCreatedAtAsc(session.getId())
        .stream()
        .map(this::toMessageResponse)
        .toList();
  }

  /**
   * Resolves a chat session while enforcing user ownership.
   */
  @Transactional(readOnly = true)
  public ChatSession requireSession(
      UUID userId,
      UUID sessionId) {

    if (sessionId == null) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Chat session ID is required");
    }

    return chatSessionRepository
        .findByIdAndUserId(sessionId, userId)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Chat session not found"));
  }

  /**
   * Retrieves relevant repository context, constructs
   * grounded prompts and streams the assistant response.
   * <p>
   * Intentionally avoids a long-running database transaction
   * across embedding retrieval and AI generation.
   */
  public SseEmitter streamReply(
      UUID userId,
      UUID sessionId,
      String userContent) {

    long startedAt = System.nanoTime();

    // 1. Validate the incoming message.
    String question = validateMessage(userContent);

    // 2. Verify session and repository ownership.
    ChatSession session = requireSession(userId, sessionId);

    Repository repo = requireReadyRepository(
        userId,
        session.getRepositoryId());

    // 3. Retrieve repository-specific code context.
    var retrievedContext = codeContextRetriever.retrieve(
        repo.getId(),
        question);

    // 4. Build grounded AI prompts.
    String systemPrompt = chatPromptBuilder.systemPrompt(
        repo.getFullName());

    String userPrompt = chatPromptBuilder.userPrompt(
        retrievedContext.contextText(),
        question);

    // 5. Persist the user message after successful retrieval.
    ChatMessage userMessage =
        chatMessagePersistenceService.persistUserMessage(
            userId,
            session.getId(),
            question);

    long preparationMs = TimeUnit.NANOSECONDS.toMillis(
        System.nanoTime() - startedAt);

    log.debug(
        "Chat prepared: sessionId={}, repositoryId={}, "
            + "messageId={}, preparationMs={}, citations={}",
        session.getId(),
        repo.getId(),
        userMessage.getId(),
        preparationMs,
        retrievedContext.citations().size());

    // 6. Delegate response streaming and assistant persistence.
    return chatStreamHandler.stream(
        userId,
        session.getId(),
        toMessageResponse(userMessage),
        retrievedContext.citations(),
        systemPrompt,
        userPrompt);
  }

  @Transactional
  public void deleteSession(UUID userId, UUID sessionId) {
    if (sessionId == null) {
      throw new NotFoundException("Chat session not found");
    }

    ChatSession session = chatSessionRepository
        .findByIdAndUserIdForUpdate(sessionId, userId)
        .orElseThrow(() ->
            new NotFoundException("Chat session not found"));

    repoService.requireOwned(session.getRepositoryId(), userId);

    int deletedMessages =
        chatMessageRepository.deleteAllBySessionId(sessionId);
    chatSessionRepository.delete(session);
    chatSessionRepository.flush();

    log.info(
        "Chat session deleted: sessionId={}, deletedMessages={}",
        sessionId,
        deletedMessages);
  }

  /**
   * Ensures that the repository belongs to the user
   * and is available for RAG chat.
   */
  private Repository requireReadyRepository(
      UUID userId,
      UUID repositoryId) {

    Repository repo = repoService.requireOwned(
        repositoryId,
        userId);

    if (repo.getIndexStatus() != IndexStatus.READY) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT,
          "Repository must be indexed before chatting");
    }

    return repo;
  }

  /**
   * Rejects invalid messages before retrieval or AI calls.
   */
  private static String validateMessage(String content) {

    if (content == null || content.isBlank()) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Message cannot be empty");
    }

    if (content.length() > MAX_MESSAGE_LENGTH) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Message cannot exceed "
              + MAX_MESSAGE_LENGTH
              + " characters");
    }

    return content.strip();
  }

  /**
   * Resolves a user-supplied or default session title.
   */
  private static String resolveTitle(
      String requestedTitle,
      String repositoryFullName) {

    if (requestedTitle == null || requestedTitle.isBlank()) {

      String defaultTitle = "Chat with " + repositoryFullName;

      int codePoints = defaultTitle.codePointCount(
          0, defaultTitle.length());

      if (codePoints <= MAX_TITLE_LENGTH) {
        return defaultTitle;
      }

      return defaultTitle.substring(
          0,
          defaultTitle.offsetByCodePoints(
              0, MAX_TITLE_LENGTH));
    }

    String title = requestedTitle.strip();

    if (title.codePointCount(0, title.length())
        > MAX_TITLE_LENGTH) {

      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Chat title cannot exceed "
              + MAX_TITLE_LENGTH
              + " characters");
    }

    return title;
  }

  private ChatSessionResponse toSessionResponse(
      ChatSession session) {

    return new ChatSessionResponse(
        session.getId(),
        session.getRepositoryId(),
        session.getTitle(),
        session.getCreatedAt());
  }

  private ChatMessageResponse toMessageResponse(
      ChatMessage message) {

    return new ChatMessageResponse(
        message.getId(),
        message.getRole(),
        message.getContent(),
        message.getCitations() == null
            ? List.of()
            : citationMapper.fromJson(message.getCitations()),
        message.getCreatedAt());
  }
}