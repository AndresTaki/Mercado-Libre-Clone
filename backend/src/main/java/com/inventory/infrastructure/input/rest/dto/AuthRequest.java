package com.inventory.infrastructure.input.rest.dto;

import lombok.Data;

@Data
public class AuthRequest {
    private String email;
    private String password;
}
