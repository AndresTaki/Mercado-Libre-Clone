package com.inventory.infrastructure.input.rest;

import com.inventory.domain.model.category.Category;
import com.inventory.domain.port.input.CategoryUseCase;
import com.inventory.infrastructure.input.rest.dto.CategoryCreateRequest;
import com.inventory.infrastructure.input.rest.dto.CategoryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryUseCase categoryUseCase;

    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(@RequestBody CategoryCreateRequest request) {
        Category category = Category.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();

        Category createdCategory = categoryUseCase.createCategory(category);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(createdCategory));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(@PathVariable UUID id, @RequestBody CategoryCreateRequest request) {
        Category categoryDetails = Category.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();

        Category updatedCategory = categoryUseCase.updateCategory(id, categoryDetails);
        return ResponseEntity.ok(toResponse(updatedCategory));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoryResponse> getCategory(@PathVariable UUID id) {
        return categoryUseCase.getCategoryById(id)
                .map(category -> ResponseEntity.ok(toResponse(category)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {
        List<CategoryResponse> responses = categoryUseCase.getAllCategories().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable UUID id) {
        categoryUseCase.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    private CategoryResponse toResponse(Category category) {
        CategoryResponse response = new CategoryResponse();
        response.setId(category.getId());
        response.setName(category.getName());
        response.setDescription(category.getDescription());
        return response;
    }
}
