package com.nexoria.backend.services.indexing;

import com.nexoria.backend.entity.IndexStatus;
import com.nexoria.backend.entity.Repository;
import com.nexoria.backend.exceptions.BadRequestException;
import com.nexoria.backend.exceptions.NotFoundException;
import com.nexoria.backend.repository.RepositoryRepository;
import com.nexoria.backend.services.AppUserService;
import com.nexoria.backend.services.github.GitHubRateLimiter;
import com.nexoria.backend.services.github.GithubApiClient;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.Filter;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class IndexingServiceResetTest {

  @Mock
  private RepositoryRepository repositoryRepository;
  @Mock
  private AppUserService userService;
  @Mock
  private GithubApiClient gitHubApiClient;
  @Mock
  private CodeFileFilter fileFilter;
  @Mock
  private CodeChunker codeChunker;
  @Mock
  private GitHubRateLimiter rateLimiter;
  @Mock
  private VectorStore vectorStore;

  @InjectMocks
  private IndexingService indexingService;

  @Test
  void resetDeletesRepositoryVectorsAndClearsIndexingState() {
    UUID repositoryId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    Repository repo = failedRepository(repositoryId, userId);
    when(repositoryRepository.findByIdAndUserIdForUpdate(repositoryId, userId))
        .thenReturn(Optional.of(repo));
    when(repositoryRepository.save(repo)).thenReturn(repo);

    Repository result = indexingService.resetIndex(repositoryId, userId);

    assertSame(repo, result);
    assertEquals(IndexStatus.PENDING, result.getIndexStatus());
    assertEquals(0, result.getChunkCount());
    assertEquals(0, result.getFilesTotal());
    assertEquals(0, result.getFilesProcessed());
    assertNull(result.getIndexedAt());
    assertNull(result.getErrorMessage());
    verify(vectorStore).delete(any(Filter.Expression.class));
    verify(repositoryRepository).save(repo);
    verifyNoInteractions(
        userService,
        gitHubApiClient,
        fileFilter,
        codeChunker,
        rateLimiter);
  }

  @Test
  void resetDoesNotRevealOrModifyRepositoriesOwnedByAnotherUser() {
    UUID repositoryId = UUID.randomUUID();
    UUID otherUserId = UUID.randomUUID();
    when(repositoryRepository.findByIdAndUserIdForUpdate(repositoryId, otherUserId))
        .thenReturn(Optional.empty());

    assertThrows(
        NotFoundException.class,
        () -> indexingService.resetIndex(repositoryId, otherUserId));

    verify(vectorStore, never()).delete(any(Filter.Expression.class));
    verify(repositoryRepository, never()).save(any(Repository.class));
  }

  @Test
  void resetRejectsRepositoriesThatAreNotFailed() {
    UUID repositoryId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    Repository repo = failedRepository(repositoryId, userId);
    repo.setIndexStatus(IndexStatus.PENDING);
    when(repositoryRepository.findByIdAndUserIdForUpdate(repositoryId, userId))
        .thenReturn(Optional.of(repo));

    assertThrows(
        BadRequestException.class,
        () -> indexingService.resetIndex(repositoryId, userId));

    verify(vectorStore, never()).delete(any(Filter.Expression.class));
    verify(repositoryRepository, never()).save(any(Repository.class));
  }

  @Test
  void cleanupFailureLeavesRepositoryFailedAndReturnsServerError() {
    UUID repositoryId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    Repository repo = failedRepository(repositoryId, userId);
    when(repositoryRepository.findByIdAndUserIdForUpdate(repositoryId, userId))
        .thenReturn(Optional.of(repo));
    org.mockito.Mockito.doThrow(new IllegalStateException("vector store unavailable"))
        .when(vectorStore).delete(any(Filter.Expression.class));

    ResponseStatusException exception = assertThrows(
        ResponseStatusException.class,
        () -> indexingService.resetIndex(repositoryId, userId));

    assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, exception.getStatusCode());
    assertEquals(IndexStatus.FAILED, repo.getIndexStatus());
    verify(repositoryRepository, never()).save(any(Repository.class));
  }

  @Test
  void resetSerializesWithIndexingAndRejectsAnActiveIndexOperation() {
    UUID repositoryId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    Repository repo = failedRepository(repositoryId, userId);
    repo.setIndexStatus(IndexStatus.INDEXING);
    when(repositoryRepository.findByIdAndUserIdForUpdate(repositoryId, userId))
        .thenReturn(Optional.of(repo));

    assertThrows(
        BadRequestException.class,
        () -> indexingService.resetIndex(repositoryId, userId));

    verify(repositoryRepository).findByIdAndUserIdForUpdate(repositoryId, userId);
    verify(vectorStore, never()).delete(any(Filter.Expression.class));
  }

  @Test
  void startIndexingUsesTheSameLockAndRejectsAnAlreadyActiveOperation() {
    UUID repositoryId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    Repository repo = failedRepository(repositoryId, userId);
    repo.setIndexStatus(IndexStatus.INDEXING);
    when(repositoryRepository.findByIdAndUserIdForUpdate(repositoryId, userId))
        .thenReturn(Optional.of(repo));

    assertThrows(
        BadRequestException.class,
        () -> indexingService.startIndexing(repositoryId, userId));

    verify(repositoryRepository).findByIdAndUserIdForUpdate(repositoryId, userId);
  }

  @Test
  void resetDeletesOnlyVectorsFilteredToThisRepository() {
    UUID repositoryId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    Repository repo = failedRepository(repositoryId, userId);
    when(repositoryRepository.findByIdAndUserIdForUpdate(repositoryId, userId))
        .thenReturn(Optional.of(repo));
    when(repositoryRepository.save(repo)).thenReturn(repo);
    ArgumentCaptor<Filter.Expression> expression =
        ArgumentCaptor.forClass(Filter.Expression.class);

    indexingService.resetIndex(repositoryId, userId);

    verify(vectorStore).delete(expression.capture());
    assertTrue(expression.getValue().toString().contains("repoId"));
    assertTrue(expression.getValue().toString().contains(repositoryId.toString()));
  }

  private Repository failedRepository(UUID repositoryId, UUID userId) {
    Repository repo = Repository.builder()
        .id(repositoryId)
        .userId(userId)
        .githubRepoId(42L)
        .owner("owner")
        .name("repository")
        .fullName("owner/repository")
        .defaultBranch("main")
        .indexStatus(IndexStatus.FAILED)
        .indexedAt(Instant.now())
        .chunkCount(12)
        .filesTotal(4)
        .filesProcessed(2)
        .errorMessage("Indexing failed")
        .build();
    return repo;
  }
}
