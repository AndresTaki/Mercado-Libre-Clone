package com.inventory.domain.port.output;

import com.inventory.domain.model.product.Product;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductOutputPort {
    Product save(Product product);
    Optional<Product> findById(UUID id);
    Optional<Product> findBySku(String sku);
    boolean existsBySku(String sku);
    List<Product> findAll();
    void deleteById(UUID id);
}
