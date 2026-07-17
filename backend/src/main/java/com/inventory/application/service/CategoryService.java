package com.inventory.application.service;

import com.inventory.domain.model.category.Category;
import com.inventory.domain.port.input.CategoryUseCase;
import com.inventory.domain.port.output.CategoryOutputPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoryService implements CategoryUseCase {

    private final CategoryOutputPort categoryOutputPort;

    @Override
    public Category createCategory(Category category) {
        if (categoryOutputPort.existsByName(category.getName())) {
            throw new IllegalArgumentException("Category with name already exists: " + category.getName());
        }
        return categoryOutputPort.save(category);
    }

    @Override
    public Category updateCategory(UUID id, Category categoryDetails) {
        Category existingCategory = categoryOutputPort.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));

        if (!existingCategory.getName().equals(categoryDetails.getName()) && 
            categoryOutputPort.existsByName(categoryDetails.getName())) {
            throw new IllegalArgumentException("Category with name already exists: " + categoryDetails.getName());
        }

        existingCategory.setName(categoryDetails.getName());
        existingCategory.setDescription(categoryDetails.getDescription());

        return categoryOutputPort.save(existingCategory);
    }

    @Override
    public Optional<Category> getCategoryById(UUID id) {
        return categoryOutputPort.findById(id);
    }

    @Override
    public Optional<Category> getCategoryByName(String name) {
        return categoryOutputPort.findByName(name);
    }

    @Override
    public List<Category> getAllCategories() {
        return categoryOutputPort.findAll();
    }

    @Override
    public void deleteCategory(UUID id) {
        categoryOutputPort.deleteById(id);
    }
}
