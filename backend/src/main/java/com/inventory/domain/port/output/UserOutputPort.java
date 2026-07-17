package com.inventory.domain.port.output;

import com.inventory.domain.model.user.User;

import java.util.Optional;
import java.util.UUID;

public interface UserOutputPort {
    User save(User user);
    Optional<User> findById(UUID id);
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    void deleteById(UUID id);
}
