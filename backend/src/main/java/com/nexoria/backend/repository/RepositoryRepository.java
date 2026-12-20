package com.nexoria.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.nexoria.backend.entity.Repository;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@org.springframework.stereotype.Repository
public interface RepositoryRepository extends
    JpaRepository<Repository, UUID> {

  List<Repository> findByUserIdOrderByFullNameAsc(UUID userId);


  Optional<Repository> findByIdAndUserId(UUID id, UUID userId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select r from Repository r where r.id = :id and r.userId = :userId")
  Optional<Repository> findByIdAndUserIdForUpdate(
      @Param("id") UUID id,
      @Param("userId") UUID userId);


  Optional<Repository> findByUserIdAndGithubRepoId(UUID userId, Long githubRepoId);
}
