package com.nexoria.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.w3c.dom.Text;

import java.time.Instant;
import java.util.UUID;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Builder
public class Users {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @Column(unique = true, nullable = false)
  private long githubId;

  @Column(unique = true, nullable = false, length = 100)
  private String githubUsername;

  @Column(nullable = false, length = 200)
  private String displayName;

  @Column(length = 500)
  private String avatarUrl;

  @Column(nullable = false, columnDefinition = "TEXT")
  private String accessToken;

  @Column(length = 500)
  private String tokenScope;

  @Column(updatable = false)
  private Instant createdAt;

  @PrePersist
  void onCreate() {
    if (createdAt == null) {
      createdAt = Instant.now();
    }
  }

}
