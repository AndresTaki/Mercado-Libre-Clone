package com.inventory.infrastructure.input.rest.dto;

import com.inventory.domain.model.user.Role;
import lombok.Data;

@Data
public class UserCreateRequest {
    private String email;
    private String password;
    private String firstName;
    private String lastName;
    private Role role;
}
