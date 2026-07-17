package com.inventory.domain.port.output;

import com.inventory.domain.model.category.Category;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryOutputPort {
    Category save(Category category);
    Optional<Category> findById(UUID id);
    Optional<Category> findByName(String name);
    boolean existsByName(String name);
    List<Category> findAll();
    void deleteById(UUID id);
}
