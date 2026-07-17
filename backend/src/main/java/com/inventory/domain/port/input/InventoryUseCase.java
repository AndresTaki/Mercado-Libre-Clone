package com.inventory.domain.port.input;

import com.inventory.domain.model.inventory.InventoryTransaction;

import java.util.List;
import java.util.UUID;

public interface InventoryUseCase {
    InventoryTransaction processTransaction(InventoryTransaction transaction);
    List<InventoryTransaction> getTransactionsByProduct(UUID productId);
}
 
