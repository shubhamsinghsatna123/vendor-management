package com.vms.auth.repository;

import com.vms.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    Optional<User> findByUsernameOrEmail(String username, String email);
    Boolean existsByUsername(String username);
    Boolean existsByEmail(String email);
    boolean existsByRoleName(String name);
    java.util.List<User> findByRole_Name(String roleName);
    long countByRole_Name(String roleName);
}
