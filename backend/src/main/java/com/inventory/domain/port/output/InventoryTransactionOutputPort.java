package com.inventory.domain.port.output;

import com.inventory.domain.model.inventory.InventoryTransaction;

import java.util.List;
import java.util.UUID;

public interface InventoryTransactionOutputPort {
    InventoryTransaction save(InventoryTransaction transaction);
    List<InventoryTransaction> findByProductId(UUID productId);
}
