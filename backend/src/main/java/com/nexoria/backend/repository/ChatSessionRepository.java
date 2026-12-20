package com.nexoria.backend.repository;


import com.nexoria.backend.entity.ChatSession;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatSessionRepository extends JpaRepository<ChatSession, UUID> {
  List<ChatSession> findByUserIdAndRepositoryIdOrderByCreatedAtDesc(UUID userId, UUID repositoryId);

  Optional<ChatSession> findByIdAndUserId(UUID id, UUID userId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select s from ChatSession s where s.id = :id and s.userId = :userId")
  Optional<ChatSession> findByIdAndUserIdForUpdate(
      @Param("id") UUID id,
      @Param("userId") UUID userId);
}
