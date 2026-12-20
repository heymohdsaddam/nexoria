package com.nexoria.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "repositories",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_user_github_repo",
            columnNames = {"user_id", "github_repo_id"}
        )
    }
)
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Repository {

  // ==================== Identity ====================

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @Column(name = "user_id", nullable = false)
  private UUID userId;

  @Column(name = "github_repo_id", nullable = false)
  private Long githubRepoId;

  // ==================== GitHub Metadata ====================

  @Column(nullable = false, length = 100)
  private String owner;

  @Column(nullable = false, length = 200)
  private String name;

  @Column(name = "full_name", nullable = false, length = 300)
  private String fullName;

  @Column(name = "is_private", nullable = false)
  private boolean isPrivate;

  @Column(name = "default_branch", nullable = false, length = 100)
  private String defaultBranch;

  @Column(length = 100)
  private String language;

  @Column(name = "html_url", length = 500)
  private String htmlUrl;

  @Column(columnDefinition = "TEXT")
  private String description;

  // ==================== Indexing Status ====================

  @Enumerated(EnumType.STRING)
  @Column(name = "index_status", nullable = false, length = 20)
  @Builder.Default
  private IndexStatus indexStatus = IndexStatus.PENDING;

  @Column(name = "indexed_at")
  private Instant indexedAt;

  // ==================== Indexing Progress ====================

  @Column(name = "chunk_count", nullable = false)
  @Builder.Default
  private int chunkCount = 0;

  @Column(name = "files_total", nullable = false)
  @Builder.Default
  private int filesTotal = 0;

  @Column(name = "files_processed", nullable = false)
  @Builder.Default
  private int filesProcessed = 0;

  @Column(name = "error_message", columnDefinition = "TEXT")
  private String errorMessage;

  // ==================== Audit Timestamps ====================

  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  // ==================== Lifecycle Callbacks ====================

  @PrePersist
  void onCreate() {
    Instant now = Instant.now();

    if (createdAt == null) {
      createdAt = now;
    }

    updatedAt = now;

    if (indexStatus == null) {
      indexStatus = IndexStatus.PENDING;
    }

    validateProgress();
  }

  @PreUpdate
  void onUpdate() {
    updatedAt = Instant.now();
    validateProgress();
  }

  // ==================== Indexing Operations ====================

  public void markIndexing() {
    this.indexStatus = IndexStatus.INDEXING;
    this.errorMessage = null;
    this.filesTotal = 0;
    this.filesProcessed = 0;
    this.chunkCount = 0;
  }

  public void markReady() {
    this.indexStatus = IndexStatus.READY;
    this.indexedAt = Instant.now();
    this.errorMessage = null;
  }

  public void markFailed(String message) {
    this.indexStatus = IndexStatus.FAILED;
    this.errorMessage = message;
  }

  public void resetIndexing() {
    this.indexStatus = IndexStatus.PENDING;
    this.indexedAt = null;
    this.chunkCount = 0;
    this.filesTotal = 0;
    this.filesProcessed = 0;
    this.errorMessage = null;
  }

  // ==================== Validation ====================

  private void validateProgress() {
    if (chunkCount < 0 || filesTotal < 0 || filesProcessed < 0) {
      throw new IllegalStateException(
          "Indexing progress cannot be negative"
      );
    }

    if (filesProcessed > filesTotal) {
      throw new IllegalStateException(
          "Processed files cannot exceed total files"
      );
    }
  }
}