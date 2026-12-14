package com.nexoria.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.encrypt.AesGcmBytesEncryptor;
import org.springframework.security.crypto.encrypt.BytesEncryptor;

@Configuration(proxyBeanMethods = false)
public class EncryptionConfig {

  @Bean
  public BytesEncryptor bytesEncryptor(
      @Value("${app.encryption.password}") String password,
      @Value("${app.encryption.salt}") String salt) {

    return AesGcmBytesEncryptor
        .withPassword(password, salt)
        .build();
  }
}