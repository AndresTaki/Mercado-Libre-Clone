package com.inventory.application.service;

import com.inventory.domain.model.user.User;
import com.inventory.domain.port.input.UserUseCase;
import com.inventory.domain.port.output.UserOutputPort;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService implements UserUseCase {

    private final UserOutputPort userOutputPort;
    private final PasswordEncoder passwordEncoder;

    @Override
    public User createUser(User user) {
        if (userOutputPort.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("User with email already exists");
        }
        
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userOutputPort.save(user);
    }

    @Override
    public Optional<User> getUserById(UUID id) {
        return userOutputPort.findById(id);
    }

    @Override
    public Optional<User> getUserByEmail(String email) {
        return userOutputPort.findByEmail(email);
    }

    @Override
    public void deleteUser(UUID id) {
        userOutputPort.deleteById(id);
    }
}
