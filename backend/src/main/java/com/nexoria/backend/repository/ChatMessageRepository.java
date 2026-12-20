package com.nexoria.backend.repository;


import com.nexoria.backend.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {
  List<ChatMessage> findBySessionIdOrderByCreatedAtAsc(UUID sessionId);

  @Modifying
  @Query("""
      DELETE FROM ChatMessage m
      WHERE m.sessionId = :sessionId
      """)
  int deleteAllBySessionId(
      @Param("sessionId") UUID sessionId);
}
