package com.inventory.infrastructure.input.rest.dto;

import lombok.Data;

@Data
public class CategoryCreateRequest {
    private String name;
    private String description;
}
