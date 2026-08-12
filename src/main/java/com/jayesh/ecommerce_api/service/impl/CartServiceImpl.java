package com.jayesh.ecommerce_api.service.impl;

import com.jayesh.ecommerce_api.dto.AddToCartRequest;
import com.jayesh.ecommerce_api.dto.CartItemResponse;
import com.jayesh.ecommerce_api.dto.CartResponse;
import com.jayesh.ecommerce_api.dto.UpdateCartItemRequest;
import com.jayesh.ecommerce_api.entity.Cart;
import com.jayesh.ecommerce_api.entity.CartItem;
import com.jayesh.ecommerce_api.entity.Product;
import com.jayesh.ecommerce_api.entity.User;
import com.jayesh.ecommerce_api.repository.CartItemRepository;
import com.jayesh.ecommerce_api.repository.CartRepository;
import com.jayesh.ecommerce_api.repository.ProductRepository;
import com.jayesh.ecommerce_api.service.CartService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Transactional
@Service
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public CartServiceImpl(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    @Override
    public CartResponse getCart(User user) {

        Cart cart = getOrCreateCart(user);

        return toResponse(cart);
    }

    @Override
    public CartResponse addItem(
            User user,
            AddToCartRequest request
    ) {

        Cart cart = getOrCreateCart(user);

        Product product = productRepository.findById(request.productId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found")
                );

        if (request.quantity() > product.getStock()) {
            throw new IllegalArgumentException(
                    "Requested quantity exceeds available stock"
            );
        }

        CartItem cartItem = cartItemRepository
                .findByCartIdAndProductId(
                        cart.getId(),
                        product.getId()
                )
                .orElse(null);

        if (cartItem == null) {

            cartItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.quantity())
                    .build();

            cart.getItems().add(cartItem);

        } else {

            int newQuantity =
                    cartItem.getQuantity() + request.quantity();

            if (newQuantity > product.getStock()) {
                throw new IllegalArgumentException(
                        "Requested quantity exceeds available stock"
                );
            }

            cartItem.setQuantity(newQuantity);
        }

        cartItemRepository.save(cartItem);

        return toResponse(cart);
    }

    @Override
    public CartResponse updateItem(
            User user,
            Long productId,
            UpdateCartItemRequest request
    ) {

        Cart cart = getOrCreateCart(user);

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found")
                );

        if (request.quantity() > product.getStock()) {
            throw new IllegalArgumentException(
                    "Requested quantity exceeds available stock"
            );
        }

        CartItem cartItem = cartItemRepository
                .findByCartIdAndProductId(
                        cart.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product is not in the cart"
                        )
                );

        cartItem.setQuantity(request.quantity());

        cartItemRepository.save(cartItem);

        return toResponse(cart);
    }

    @Override
    public void removeItem(
            User user,
            Long productId
    ) {

        Cart cart = getOrCreateCart(user);

        CartItem cartItem = cartItemRepository
                .findByCartIdAndProductId(
                        cart.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product is not in the cart"
                        )
                );

        cart.getItems().remove(cartItem);

        cartItemRepository.delete(cartItem);
    }

    private Cart getOrCreateCart(User user) {

        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {

                    Cart cart = Cart.builder()
                            .user(user)
                            .items(new ArrayList<>())
                            .build();

                    return cartRepository.save(cart);
                });
    }

    private CartResponse toResponse(Cart cart) {

        List<CartItemResponse> items = cart.getItems()
                .stream()
                .map(this::toItemResponse)
                .toList();

        BigDecimal total = items.stream()
                .map(CartItemResponse::subtotal)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add
                );

        return new CartResponse(
                cart.getId(),
                cart.getUser().getId(),
                items,
                total
        );
    }

    private CartItemResponse toItemResponse(CartItem item) {

        BigDecimal subtotal = item.getProduct()
                .getPrice()
                .multiply(
                        BigDecimal.valueOf(item.getQuantity())
                );

        return new CartItemResponse(
                item.getProduct().getId(),
                item.getProduct().getName(),
                item.getProduct().getPrice(),
                item.getQuantity(),
                subtotal
        );
    }
}