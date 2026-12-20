
package com.nexoria.backend.services.indexing;

import com.nexoria.backend.entity.IndexStatus;
import com.nexoria.backend.entity.Repository;
import com.nexoria.backend.exceptions.BadRequestException;
import com.nexoria.backend.exceptions.NotFoundException;
import com.nexoria.backend.repository.RepositoryRepository;
import com.nexoria.backend.services.AppUserService;
import com.nexoria.backend.services.ai.RagSettings;
import com.nexoria.backend.services.github.GitHubRateLimiter;
import com.nexoria.backend.services.github.GithubApiClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class IndexingService {

  private static final int VECTOR_BATCH_SIZE = 32;
  private static final int PROGRESS_EVERY_N_FILES = 5;
  private static final String QUOTA_ERROR_MESSAGE =
      "The AI provider's quota or rate limit has been exceeded. Please try again later.";

  private final RepositoryRepository repositoryRepository;
  private final AppUserService userService;
  private final GithubApiClient gitHubApiClient;
  private final CodeFileFilter fileFilter;
  private final CodeChunker codeChunker;
  private final GitHubRateLimiter rateLimiter;
  private final VectorStore vectorStore;

  @Value("${app.indexing.max-file-bytes:102400}")
  private long maxFileBytes;

  // ==================== Start Indexing ====================

  @Transactional
  public Repository startIndexing(UUID repoId, UUID userId) {

    Repository repo = repositoryRepository
        .findByIdAndUserIdForUpdate(repoId, userId)
        .orElseThrow(() ->
            new NotFoundException("Repository not found"));

    if (repo.getIndexStatus() == IndexStatus.INDEXING) {
      throw new BadRequestException(
          "Repository is already being indexed");
    }

    repo.markIndexing();

    return repositoryRepository.save(repo);
  }

  @Transactional
  public Repository resetIndex(UUID repoId, UUID userId) {
    Repository repo = repositoryRepository
        .findByIdAndUserIdForUpdate(repoId, userId)
        .orElseThrow(() ->
            new NotFoundException("Repository not found"));

    if (repo.getIndexStatus() != IndexStatus.FAILED) {
      throw new BadRequestException(
          "Only repositories with failed indexing can be reset");
    }

    try {
      deleteExistingVectors(repoId.toString());
    } catch (RuntimeException ex) {
      log.error("Could not clear embeddings for repository {}", repoId, ex);
      throw new ResponseStatusException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          "Could not remove incomplete embeddings. The repository remains in the failed state.",
          ex);
    }

    repo.resetIndexing();
    return repositoryRepository.save(repo);
  }

  // ==================== Async Indexing ====================

  @Async("indexingExecutor")
  public void indexAsync(UUID repoId, UUID userId) {
    try {
      doIndex(repoId, userId);
    } catch (Exception ex) {
      log.error("Indexing failed for repository {}", repoId, ex);

      markFailed(repoId, userId, getIndexingErrorMessage(ex));
    }
  }

  // ==================== Indexing Pipeline ====================

  private void doIndex(UUID repoId, UUID userId) {

    Repository repo = repositoryRepository
        .findByIdAndUserId(repoId, userId)
        .orElseThrow(() ->
            new NotFoundException("Repository not found"));

    String token = userService.decryptAccessToken(
        userService.requiredById(userId)
    );

    Map<String, Object> tree = gitHubApiClient.getRepoTree(
        token,
        repo.getOwner(),
        repo.getName(),
        repo.getDefaultBranch()
    );

    List<String> filePaths = listIndexableFiles(tree);

    deleteExistingVectors(repoId.toString());

    int totalFiles = filePaths.size();
    int processed = 0;
    int totalChunks = 0;

    updateProgress(repoId, totalFiles, processed, totalChunks);

    List<Document> batch = new ArrayList<>();

    for (String path : filePaths) {

      String content = gitHubApiClient.getFileContent(
          token,
          repo.getOwner(),
          repo.getName(),
          path
      );

      if (content == null) {
        throw new IllegalStateException(
            "Could not retrieve file: " + path);
      }

      List<Document> chunks = codeChunker.chunkFile(
          repoId.toString(),
          path,
          content
      );

      for (Document chunk : chunks) {
        batch.add(chunk);

        if (batch.size() >= VECTOR_BATCH_SIZE) {
          vectorStore.add(batch);
          totalChunks += batch.size();
          batch.clear();
        }
      }

      processed++;

      if (processed % PROGRESS_EVERY_N_FILES == 0
          || processed == totalFiles) {

        updateProgress(
            repoId,
            totalFiles,
            processed,
            totalChunks
        );
      }

      rateLimiter.pause();
    }

    // Store the remaining documents.

    if (!batch.isEmpty()) {
      vectorStore.add(batch);
      totalChunks += batch.size();
      batch.clear();
    }

    markReady(
        repoId,
        totalFiles,
        processed,
        totalChunks,
        repo.getFullName()
    );
  }

  // ==================== File Filtering ====================

  @SuppressWarnings("unchecked")
  private List<String> listIndexableFiles(
      Map<String, Object> tree) {

    if (tree == null || tree.get("tree") == null) {
      throw new IllegalStateException(
          "Could not retrieve repository file tree");
    }

    if (Boolean.TRUE.equals(tree.get("truncated"))) {
      throw new IllegalStateException(
          "GitHub returned an incomplete repository tree");
    }

    List<Map<String, Object>> entries =
        (List<Map<String, Object>>) tree.get("tree");

    return entries.stream()
        .filter(entry ->
            "blob".equals(String.valueOf(entry.get("type"))))
        .filter(entry -> {

          String path = String.valueOf(entry.get("path"));

          long size = entry.get("size") instanceof Number number
              ? number.longValue()
              : 0L;

          return fileFilter.isEligible(
              path,
              size,
              maxFileBytes
          );
        })
        .map(entry -> String.valueOf(entry.get("path")))
        .toList();
  }

  // ==================== Vector Management ====================

  private void deleteExistingVectors(String repoId) {

    var filter = new FilterExpressionBuilder()
        .eq(RagSettings.METADATA_REPO_ID, repoId)
        .build();

    vectorStore.delete(filter);

    log.debug("Deleted existing vectors for repository {}", repoId);
  }

  // ==================== Progress Management ====================

  private void updateProgress(
      UUID repoId,
      int total,
      int processed,
      int chunks) {

    Repository repo = repositoryRepository.findById(repoId)
        .orElseThrow(() ->
            new NotFoundException("Repository not found"));

    repo.setFilesTotal(total);
    repo.setFilesProcessed(processed);
    repo.setChunkCount(chunks);
    repo.setIndexStatus(IndexStatus.INDEXING);
    repo.setErrorMessage(null);
    repo.setUpdatedAt(Instant.now());

    repositoryRepository.save(repo);
  }

  // ==================== Indexing Success ====================

  private void markReady(
      UUID repoId,
      int totalFiles,
      int processedFiles,
      int totalChunks,
      String fullName) {

    Repository repo = repositoryRepository.findById(repoId)
        .orElseThrow(() ->
            new NotFoundException("Repository not found"));

    repo.setFilesTotal(totalFiles);
    repo.setFilesProcessed(processedFiles);
    repo.setChunkCount(totalChunks);

    repo.markReady();

    repositoryRepository.save(repo);

    log.info(
        "Indexed {} files ({} chunks) for {}",
        processedFiles,
        totalChunks,
        fullName
    );
  }

  // ==================== Indexing Failure ====================

  private void markFailed(
      UUID repoId,
      UUID userId,
      String message) {

    repositoryRepository
        .findByIdAndUserId(repoId, userId)
        .ifPresent(repo -> {

          String errorMessage =
              message == null || message.isBlank()
                  ? "An unexpected indexing error occurred"
                  : message;

          if (errorMessage.length() > 2000) {
            errorMessage = errorMessage.substring(0, 2000);
          }

          repo.markFailed(errorMessage);

          repositoryRepository.save(repo);
        });
  }

  private String getIndexingErrorMessage(Throwable error) {
    StringBuilder messages = new StringBuilder();

    for (Throwable cause = error; cause != null; cause = cause.getCause()) {
      if (cause.getMessage() != null) {
        messages.append(' ').append(cause.getMessage());
      }
    }

    String combinedMessage = messages.toString();
    String normalizedMessage = combinedMessage.toUpperCase(Locale.ROOT);
    if (normalizedMessage.contains("429")
        && normalizedMessage.contains("RESOURCE_EXHAUSTED")) {
      return QUOTA_ERROR_MESSAGE;
    }

    return error.getMessage();
  }
}
