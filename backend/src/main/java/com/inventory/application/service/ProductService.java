package com.inventory.application.service;

import com.inventory.domain.model.product.Product;
import com.inventory.domain.port.input.ProductUseCase;
import com.inventory.domain.port.output.ProductOutputPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductService implements ProductUseCase {

    private final ProductOutputPort productOutputPort;

    @Override
    public Product createProduct(Product product) {
        if (productOutputPort.existsBySku(product.getSku())) {
            throw new IllegalArgumentException("Product with SKU already exists: " + product.getSku());
        }
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());
        return productOutputPort.save(product);
    }

    @Override
    public Product updateProduct(UUID id, Product productDetails) {
        Product existingProduct = productOutputPort.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));

        if (!existingProduct.getSku().equals(productDetails.getSku()) && 
            productOutputPort.existsBySku(productDetails.getSku())) {
            throw new IllegalArgumentException("Product with SKU already exists: " + productDetails.getSku());
        }

        existingProduct.setName(productDetails.getName());
        existingProduct.setDescription(productDetails.getDescription());
        existingProduct.setSku(productDetails.getSku());
        existingProduct.setPrice(productDetails.getPrice());
        existingProduct.setStockQuantity(productDetails.getStockQuantity());
        existingProduct.setActive(productDetails.isActive());
        existingProduct.setUpdatedAt(LocalDateTime.now());

        return productOutputPort.save(existingProduct);
    }

    @Override
    public Optional<Product> getProductById(UUID id) {
        return productOutputPort.findById(id);
    }

    @Override
    public Optional<Product> getProductBySku(String sku) {
        return productOutputPort.findBySku(sku);
    }

    @Override
    public List<Product> getAllProducts() {
        return productOutputPort.findAll();
    }

    @Override
    public void deleteProduct(UUID id) {
        productOutputPort.deleteById(id);
    }
}
