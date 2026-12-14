package com.nexoria.backend.services;

import com.nexoria.backend.entity.AppUser;
import com.nexoria.backend.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppUserService {
  private final AppUserRepository repo;
  private final EncryptionService encryptor;

  @Transactional
  public AppUser upsertFromGitHub(Map<String, Object> attributes, String accessToken, String scopes) {
    Long githubId = toLong(attributes.get("id"));
    String login = String.valueOf(attributes.get("login"));
    String name = attributes.get("name") != null
        ? String.valueOf(attributes.get("name"))
        : login;
    String avatarUrl = attributes.get("avatar_url") != null
        ? String.valueOf(attributes.get("avatar_url"))
        : null;

    String encryptedToken = encryptor.encrypt(accessToken);

    AppUser users = repo.findByGithubId(githubId).orElseGet(AppUser::new);
    users.setGithubId(githubId);
    users.setGithubUsername(login);
    users.setDisplayName(name);
    users.setAvatarUrl(avatarUrl);
    users.setAccessToken(encryptedToken);
    users.setTokenScope(scopes);
    return repo.save(users);
  }

  @Transactional(readOnly = true)
  public AppUser requiredById(UUID id) {
    return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
  }

  public String decryptAccessToken(AppUser user) {
    return encryptor.decrypt(user.getAccessToken());
  }

  private static Long toLong(Object value) {
    if (value instanceof Number number) return number.longValue();
    return Long.parseLong(String.valueOf(value));
  }


}
