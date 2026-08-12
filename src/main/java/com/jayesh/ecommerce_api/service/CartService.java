package com.jayesh.ecommerce_api.service;

import com.jayesh.ecommerce_api.dto.AddToCartRequest;
import com.jayesh.ecommerce_api.dto.CartResponse;
import com.jayesh.ecommerce_api.dto.UpdateCartItemRequest;
import com.jayesh.ecommerce_api.entity.User;

public interface CartService {

    CartResponse getCart(User user);

    CartResponse addItem(
            User user,
            AddToCartRequest request
    );

    CartResponse updateItem(
            User user,
            Long productId,
            UpdateCartItemRequest request
    );

    void removeItem(
            User user,
            Long productId
    );
}