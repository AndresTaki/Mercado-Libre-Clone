package com.inventory.infrastructure.output.jpa.adapter;

import com.inventory.domain.model.product.Product;
import com.inventory.domain.port.output.ProductOutputPort;
import com.inventory.infrastructure.output.jpa.entity.ProductEntity;
import com.inventory.infrastructure.output.jpa.mapper.ProductMapper;
import com.inventory.infrastructure.output.jpa.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@SuppressWarnings("null")
public class ProductJpaAdapter implements ProductOutputPort {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Override
    public Product save(Product product) {
        ProductEntity entity = productMapper.toEntity(product);
        ProductEntity savedEntity = productRepository.save(entity);
        return productMapper.toDomain(savedEntity);
    }

    @Override
    public Optional<Product> findById(UUID id) {
        return productRepository.findById(id).map(productMapper::toDomain);
    }

    @Override
    public Optional<Product> findBySku(String sku) {
        return productRepository.findBySku(sku).map(productMapper::toDomain);
    }

    @Override
    public boolean existsBySku(String sku) {
        return productRepository.existsBySku(sku);
    }

    @Override
    public List<Product> findAll() {
        return productRepository.findAll().stream()
                .map(productMapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteById(UUID id) {
        productRepository.deleteById(id);
    }
}
