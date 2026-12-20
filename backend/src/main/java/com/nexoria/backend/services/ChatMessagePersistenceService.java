package com.nexoria.backend.services;

import com.nexoria.backend.entity.ChatMessage;
import com.nexoria.backend.entity.ChatSession;
import com.nexoria.backend.entity.MessageRole;
import com.nexoria.backend.exceptions.NotFoundException;
import com.nexoria.backend.repository.ChatMessageRepository;
import com.nexoria.backend.repository.ChatSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatMessagePersistenceService {

  private final ChatSessionRepository chatSessionRepository;
  private final ChatMessageRepository chatMessageRepository;
  private final RepoService repoService;

  @Transactional
  public ChatMessage persistUserMessage(
      UUID userId,
      UUID sessionId,
      String content) {

    ChatSession session = requireOwnedLockedSession(userId, sessionId);
    repoService.requireOwned(session.getRepositoryId(), userId);

    return chatMessageRepository.save(
        ChatMessage.builder()
            .sessionId(session.getId())
            .role(MessageRole.USER)
            .content(content)
            .build());
  }

  @Transactional
  public ChatMessage persistAssistantMessage(
      UUID userId,
      UUID sessionId,
      String content,
      String citationsJson) {

    ChatSession session =
        requireOwnedLockedSession(userId, sessionId);
    repoService.requireOwned(session.getRepositoryId(), userId);

    return chatMessageRepository.save(
        ChatMessage.builder()
            .sessionId(sessionId)
            .role(MessageRole.ASSISTANT)
            .content(content)
            .citations(citationsJson)
            .build());
  }

  @Transactional(readOnly = true)
  public boolean sessionExistsAndIsOwned(
      UUID userId,
      UUID sessionId) {
    return chatSessionRepository
        .findByIdAndUserId(sessionId, userId)
        .isPresent();
  }

  private ChatSession requireOwnedLockedSession(
      UUID userId,
      UUID sessionId) {
    if (sessionId == null) {
      throw new NotFoundException("Chat session not found");
    }

    return chatSessionRepository
        .findByIdAndUserIdForUpdate(sessionId, userId)
        .orElseThrow(() ->
            new NotFoundException("Chat session not found"));
  }
}
