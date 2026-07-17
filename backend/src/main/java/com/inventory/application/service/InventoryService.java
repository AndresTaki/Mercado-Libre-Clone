package com.inventory.application.service;

import com.inventory.domain.model.inventory.InventoryTransaction;
import com.inventory.domain.model.inventory.TransactionType;
import com.inventory.domain.model.product.Product;
import com.inventory.domain.port.input.InventoryUseCase;
import com.inventory.domain.port.output.InventoryTransactionOutputPort;
import com.inventory.domain.port.output.ProductOutputPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InventoryService implements InventoryUseCase {

    private final InventoryTransactionOutputPort transactionOutputPort;
    private final ProductOutputPort productOutputPort;

    @Override
    @Transactional
    public InventoryTransaction processTransaction(InventoryTransaction transaction) {
        Product product = productOutputPort.findById(transaction.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + transaction.getProductId()));

        if (transaction.getQuantity() <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        if (transaction.getType() == TransactionType.OUT && product.getStockQuantity() < transaction.getQuantity()) {
            throw new IllegalArgumentException("Insufficient stock for product: " + product.getName());
        }

        if (transaction.getType() == TransactionType.IN) {
            product.setStockQuantity(product.getStockQuantity() + transaction.getQuantity());
        } else if (transaction.getType() == TransactionType.OUT) {
            product.setStockQuantity(product.getStockQuantity() - transaction.getQuantity());
        } else if (transaction.getType() == TransactionType.ADJUSTMENT) {
            // Depending on business logic, an adjustment could be a direct set or a delta. 
            // Here we treat positive quantity as IN, negative (if we allowed it) as OUT, 
            // but since quantity must be > 0, we can define adjustment as "setting" the stock exactly,
            // or just keeping it simple for now. Let's just do a basic ADD for adjustment if we don't have a sign.
            // Actually, let's keep it simple: IN adds, OUT subtracts. ADJUSTMENT sets (we'd need a separate logic).
            throw new UnsupportedOperationException("Adjustment logic not fully implemented");
        }

        product.setUpdatedAt(LocalDateTime.now());
        productOutputPort.save(product);

        transaction.setTransactionDate(LocalDateTime.now());
        return transactionOutputPort.save(transaction);
    }

    @Override
    public List<InventoryTransaction> getTransactionsByProduct(UUID productId) {
        return transactionOutputPort.findByProductId(productId);
    }
}
