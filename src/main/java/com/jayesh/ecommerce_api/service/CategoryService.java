package com.jayesh.ecommerce_api.service;

import com.jayesh.ecommerce_api.dto.CategoryRequest;
import com.jayesh.ecommerce_api.dto.CategoryResponse;

import java.util.List;

public interface CategoryService {

    CategoryResponse create(CategoryRequest request);

    List<CategoryResponse> getAll();

    CategoryResponse getById(Long id);
}