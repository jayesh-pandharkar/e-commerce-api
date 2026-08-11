package com.jayesh.ecommerce_api.service;

import com.jayesh.ecommerce_api.dto.ProductRequest;
import com.jayesh.ecommerce_api.dto.ProductResponse;

import java.util.List;

public interface ProductService {

    ProductResponse create(ProductRequest request);

    List<ProductResponse> getAll();

    ProductResponse getById(Long id);

    ProductResponse update(Long id, ProductRequest request);

    void delete(Long id);

    List<ProductResponse> getByCategory(Long categoryId);
}