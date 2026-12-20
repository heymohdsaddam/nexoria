package com.nexoria.backend.controllers;

import com.nexoria.backend.dto.IndexStatusResponse;
import com.nexoria.backend.dto.RepositoryResponse;
import com.nexoria.backend.entity.Repository;
import com.nexoria.backend.security.CurrentUser;
import com.nexoria.backend.services.RepoService;
import com.nexoria.backend.services.indexing.IndexingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/repos")
@RequiredArgsConstructor
public class RepoController {
  private final CurrentUser currentUser;
  private final RepoService repoService;
  private final IndexingService indexingService;

  @GetMapping
  public List<RepositoryResponse> list(@RequestParam(name = "refresh", defaultValue = "true") boolean refresh) {
    UUID userId = currentUser.require().getId();
    if (refresh) {
      return repoService.syncAndListRepo(userId);
    }
    return repoService.listStored(userId);
  }

  @GetMapping("/{id}")
  public RepositoryResponse get(@PathVariable UUID id) {
    UUID userId = currentUser.require().getId();
    return repoService.toResponse(repoService.requireOwned(id, userId));
  }

  @PostMapping("/{id}/index")
  public ResponseEntity<RepositoryResponse> index(@PathVariable UUID id) {
    UUID userId = currentUser.require().getId();
    Repository repo = indexingService.startIndexing(id, userId);
    indexingService.indexAsync(id, userId);
    return ResponseEntity.status(HttpStatus.ACCEPTED).body(repoService.toResponse(repo));
  }

  @PostMapping("/{id}/reset-index")
  public RepositoryResponse resetIndex(@PathVariable UUID id) {
    UUID userId = currentUser.require().getId();
    return repoService.toResponse(indexingService.resetIndex(id, userId));
  }

  @GetMapping("/{id}/status")
  public IndexStatusResponse status(@PathVariable UUID id) {
    UUID userId = currentUser.require().getId();
    return repoService.status(id, userId);
  }

}