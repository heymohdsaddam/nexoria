package com.nexoria.backend.services;

import com.nexoria.backend.entity.ChatSession;
import com.nexoria.backend.exceptions.NotFoundException;
import com.nexoria.backend.repository.ChatMessageRepository;
import com.nexoria.backend.repository.ChatSessionRepository;
import com.nexoria.backend.services.ai.ChatPromptBuilder;
import com.nexoria.backend.services.ai.ChatStreamHandler;
import com.nexoria.backend.services.ai.CitationMapper;
import com.nexoria.backend.services.ai.CodeContextRetriever;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatServiceDeleteTest {

  @Mock ChatSessionRepository chatSessionRepository;
  @Mock ChatMessageRepository chatMessageRepository;
  @Mock RepoService repoService;
  @Mock CodeContextRetriever codeContextRetriever;
  @Mock ChatPromptBuilder chatPromptBuilder;
  @Mock ChatStreamHandler chatStreamHandler;
  @Mock CitationMapper citationMapper;
  @Mock ChatMessagePersistenceService persistenceService;

  @InjectMocks ChatService chatService;

  @Test
  void deletesOwnedSessionAndMessages() {
    UUID userId = UUID.randomUUID();
    UUID sessionId = UUID.randomUUID();
    UUID repositoryId = UUID.randomUUID();
    ChatSession session = ChatSession.builder()
        .id(sessionId)
        .userId(userId)
        .repositoryId(repositoryId)
        .title("Test chat")
        .build();

    when(chatSessionRepository.findByIdAndUserIdForUpdate(sessionId, userId))
        .thenReturn(Optional.of(session));
    when(chatMessageRepository.deleteAllBySessionId(sessionId))
        .thenReturn(3);

    chatService.deleteSession(userId, sessionId);

    verify(repoService).requireOwned(repositoryId, userId);
    verify(chatMessageRepository).deleteAllBySessionId(sessionId);
    verify(chatSessionRepository).delete(session);
  }

  @Test
  void rejectsSessionNotOwnedByUser() {
    UUID userId = UUID.randomUUID();
    UUID sessionId = UUID.randomUUID();

    when(chatSessionRepository.findByIdAndUserIdForUpdate(sessionId, userId))
        .thenReturn(Optional.empty());

    assertThrows(
        NotFoundException.class,
        () -> chatService.deleteSession(userId, sessionId));
  }
}
