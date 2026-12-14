package com.nexoria.backend.security;

import java.util.Collection;
import java.util.Map;
import java.util.UUID;

import com.nexoria.backend.entity.AppUser;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.oauth2.core.user.OAuth2User;


public class AppUserPrincipal implements OAuth2User {

  @Getter
  private final AppUser user;
  private final Map<String, Object> attributes;

  public AppUserPrincipal(AppUser user, Map<String, Object> attributes) {
    this.user= user;
    this.attributes = attributes;
  }

  public UUID getId() {
    return user.getId();
  }

  @Override
  public Map<String, Object> getAttributes() {
    return attributes;
  }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    return AuthorityUtils.createAuthorityList("ROLE_USER");
  }

  @Override
  public String getName() {
    return user.getId().toString();
  }
}
