package com.inventory.infrastructure.input.rest.dto;

import com.inventory.domain.model.inventory.TransactionType;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class InventoryTransactionResponse {
    private UUID id;
    private UUID productId;
    private TransactionType type;
    private Integer quantity;
    private String reference;
    private String notes;
    private LocalDateTime transactionDate;
}
