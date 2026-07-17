package com.inventory.domain.model.inventory;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryTransaction {
    private UUID id;
    private UUID productId;
    private TransactionType type;
    private Integer quantity;
    private String reference; // e.g., Order ID, PO ID
    private String notes;
    private LocalDateTime transactionDate;
}
