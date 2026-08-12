package com.jayesh.ecommerce_api.controller;

import com.jayesh.ecommerce_api.dto.AddToCartRequest;
import com.jayesh.ecommerce_api.dto.CartResponse;
import com.jayesh.ecommerce_api.dto.UpdateCartItemRequest;
import com.jayesh.ecommerce_api.entity.User;
import com.jayesh.ecommerce_api.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            Authentication authentication
    ) {

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(
                cartService.getCart(user)
        );
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
            Authentication authentication,
            @Valid @RequestBody AddToCartRequest request
    ) {

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(
                cartService.addItem(user, request)
        );
    }

    @PutMapping("/items/{productId}")
    public ResponseEntity<CartResponse> updateItem(
            Authentication authentication,
            @PathVariable Long productId,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(
                cartService.updateItem(
                        user,
                        productId,
                        request
                )
        );
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<Void> removeItem(
            Authentication authentication,
            @PathVariable Long productId
    ) {

        User user = (User) authentication.getPrincipal();

        cartService.removeItem(
                user,
                productId
        );

        return ResponseEntity.noContent().build();
    }
}