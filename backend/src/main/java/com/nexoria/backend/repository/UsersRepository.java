package com.nexoria.backend.repository;

import com.nexoria.backend.entity.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UsersRepository extends JpaRepository<Users, UUID> {

  Optional<Users> findByGithubId(Long githubId);
}
