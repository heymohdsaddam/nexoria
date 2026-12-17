package com.nexoria.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "app_user")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AppUser {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @Column(unique = true, nullable = false)
  private Long githubId;

  @Column(unique = true, nullable = false, length = 100)
  private String githubUsername;

  @Column(nullable = false, length = 200)
  private String displayName;

  @Column(length = 500)
  private String avatarUrl;

  @JsonIgnore
  @Column(nullable = false, columnDefinition = "TEXT")
  private String accessToken;

  @Column(length = 500)
  private String tokenScope;

  @Column(nullable = false, updatable = false)
  private Instant createdAt;

  @PrePersist
  void onCreate() {
    if (createdAt == null) {
      createdAt = Instant.now();
    }
  }
}