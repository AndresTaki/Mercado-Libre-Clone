package com.inventory.domain.port.input;

import com.inventory.domain.model.user.User;

import java.util.Optional;
import java.util.UUID;

public interface UserUseCase {
    User createUser(User user);
    Optional<User> getUserById(UUID id);
    Optional<User> getUserByEmail(String email);
    void deleteUser(UUID id);
}
