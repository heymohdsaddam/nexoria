package com.nexoria.backend.controllers;

import com.nexoria.backend.dto.UserResponse;
import com.nexoria.backend.entity.AppUser;
import com.nexoria.backend.security.AppUserPrincipal;
import com.nexoria.backend.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
  private final CurrentUser currentUser;

  @GetMapping("/login/auth")
  public Map<String, String> loginUrl() {
    return Map.of("url", "/oauth2/authorization/github");
  }

  @GetMapping("/me")
  public ResponseEntity<UserResponse> me() {
    AppUserPrincipal principal = currentUser.require();
    AppUser user = principal.getUser();
    return ResponseEntity.ok(UserResponse.from(user));
  }
}
