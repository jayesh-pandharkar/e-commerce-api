package com.jayesh.ecommerce_api.service.impl;

import com.jayesh.ecommerce_api.dto.CategoryRequest;
import com.jayesh.ecommerce_api.dto.CategoryResponse;
import com.jayesh.ecommerce_api.entity.Category;
import com.jayesh.ecommerce_api.repository.CategoryRepository;
import com.jayesh.ecommerce_api.service.CategoryService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public CategoryResponse create(CategoryRequest request) {

        if (categoryRepository.existsByNameIgnoreCase(request.name())) {
            throw new IllegalArgumentException(
                    "Category already exists"
            );
        }

        Category category = Category.builder()
                .name(request.name())
                .build();

        Category saved = categoryRepository.save(category);

        return toResponse(saved);
    }

    @Override
    public List<CategoryResponse> getAll() {

        return categoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public CategoryResponse getById(Long id) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Category not found"
                        )
                );

        return toResponse(category);
    }

    private CategoryResponse toResponse(Category category) {

        return new CategoryResponse(
                category.getId(),
                category.getName()
        );
    }
}