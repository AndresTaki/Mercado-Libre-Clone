package com.inventory.domain.port.input;

import com.inventory.domain.model.product.Product;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductUseCase {
    Product createProduct(Product product);
    Product updateProduct(UUID id, Product product);
    Optional<Product> getProductById(UUID id);
    Optional<Product> getProductBySku(String sku);
    List<Product> getAllProducts();
    void deleteProduct(UUID id);
}
