package com.inventory.infrastructure.input.rest.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductCreateRequest {
    private String name;
    private String description;
    private String sku;
    private BigDecimal price;
    private Integer stockQuantity;
}
