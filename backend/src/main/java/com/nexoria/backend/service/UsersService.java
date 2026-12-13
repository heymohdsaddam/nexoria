package com.nexoria.backend.service;

import com.nexoria.backend.entity.Users;
import com.nexoria.backend.repository.UsersRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {
  private final UsersRepository repo;
  private final EncryptionService encryptor;

  @Transactional
  public Users requiredById(UUID id) {
    return repo.findById(id).
        orElseThrow(() -> new IllegalArgumentException("User not found"));
  }

  public String decryptAccessToken(Users users) {
    return encryptor.decrypt(users.getAccessToken());
  }

  private static Long toLong(Object value) {
    if (value instanceof Number number)
      return number.longValue();
    return Long.parseLong(String.valueOf(value));
  }

}
