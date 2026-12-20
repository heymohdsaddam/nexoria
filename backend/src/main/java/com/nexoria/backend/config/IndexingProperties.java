package com.nexoria.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.indexing")
public record IndexingProperties(

    // Repository limits
    int maxFileBytes,
    long maxRepositoryBytes,
    int maxFiles,
    int maxChunks,
    long maxEmbeddingTokens,

    // Chunking
    int chunkSizeTokens,
    int chunkOverlapTokens,

    // Embedding
    int embeddingBatchSize,

    // Concurrency
    int maxConcurrentJobs

) {

  public IndexingProperties {

    if (maxFileBytes <= 0
        || maxRepositoryBytes < maxFileBytes
        || maxFiles <= 0
        || maxChunks <= 0
        || maxEmbeddingTokens <= 0) {

      throw new IllegalArgumentException(
          "Invalid repository indexing limits");
    }

    if (chunkSizeTokens < 50
        || chunkOverlapTokens < 0
        || chunkOverlapTokens >= chunkSizeTokens) {

      throw new IllegalArgumentException(
          "Invalid chunk size or overlap");
    }

    if (embeddingBatchSize <= 0
        || maxConcurrentJobs <= 0) {

      throw new IllegalArgumentException(
          "Invalid embedding or concurrency settings");
    }
  }
}