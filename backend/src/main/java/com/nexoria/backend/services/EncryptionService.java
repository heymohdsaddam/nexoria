package com.nexoria.backend.services;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.encrypt.BytesEncryptor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class EncryptionService {

  private final BytesEncryptor bytesEncryptor;

  public String encrypt(String plainText) {
    byte[] encrypted = bytesEncryptor.encrypt(
        plainText.getBytes(StandardCharsets.UTF_8)
    );

    return Base64.getEncoder().encodeToString(encrypted);
  }

  public String decrypt(String encryptedText) {
    byte[] decoded = Base64.getDecoder().decode(encryptedText);

    byte[] decrypted = bytesEncryptor.decrypt(decoded);

    return new String(decrypted, StandardCharsets.UTF_8);
  }
}