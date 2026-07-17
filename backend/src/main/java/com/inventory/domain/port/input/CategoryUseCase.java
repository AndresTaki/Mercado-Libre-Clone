package com.inventory.domain.port.input;

import com.inventory.domain.model.category.Category;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryUseCase {
    Category createCategory(Category category);
    Category updateCategory(UUID id, Category category);
    Optional<Category> getCategoryById(UUID id);
    Optional<Category> getCategoryByName(String name);
    List<Category> getAllCategories();
    void deleteCategory(UUID id);
}
