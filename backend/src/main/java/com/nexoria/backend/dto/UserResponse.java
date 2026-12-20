package com.nexoria.backend.dto;

import com.nexoria.backend.entity.AppUser;

import java.util.UUID;

public record UserResponse(
    UUID id,
    Long githubId,
    String githubUsername,
    String displayName,
    String avatarUrl
) {

  public static UserResponse from(AppUser user) {
    return new UserResponse(
        user.getId(),
        user.getGithubId(),
        user.getGithubUsername(),
        user.getDisplayName(),
        user.getAvatarUrl()
    );
  }
}