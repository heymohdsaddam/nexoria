package com.nexoria.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.nexoria.backend.entity.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@org.springframework.stereotype.Repository
public interface RepositoryRepository extends
    JpaRepository<Repository, UUID> {

  List<Repository> findByUserIdOrderByFullNameAsc(UUID userId);


  Optional<Repository> findByIdAndUserId(UUID id, UUID userId);


  Optional<Repository> findByUserIdAndGithubRepoId(UUID userId, Long githubRepoId);
}
