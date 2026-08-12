package com.jayesh.ecommerce_api.service.impl;

import com.jayesh.ecommerce_api.dto.OrderItemResponse;
import com.jayesh.ecommerce_api.dto.OrderResponse;
import com.jayesh.ecommerce_api.entity.Cart;
import com.jayesh.ecommerce_api.entity.CartItem;
import com.jayesh.ecommerce_api.entity.Order;
import com.jayesh.ecommerce_api.entity.OrderItem;
import com.jayesh.ecommerce_api.entity.OrderStatus;
import com.jayesh.ecommerce_api.entity.Product;
import com.jayesh.ecommerce_api.entity.User;
import com.jayesh.ecommerce_api.repository.CartRepository;
import com.jayesh.ecommerce_api.repository.OrderRepository;
import com.jayesh.ecommerce_api.service.OrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;

    public OrderServiceImpl(
            OrderRepository orderRepository,
            CartRepository cartRepository
    ) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
    }

    @Transactional
    @Override
    public OrderResponse placeOrder(User user) {

        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Cart not found")
                );

        if (cart.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "Cannot place order with an empty cart"
            );
        }

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {

            Product product = cartItem.getProduct();

            if (cartItem.getQuantity() > product.getStock()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for product: "
                                + product.getName()
                );
            }

            BigDecimal subtotal = product.getPrice()
                    .multiply(
                            BigDecimal.valueOf(
                                    cartItem.getQuantity()
                            )
                    );

            total = total.add(subtotal);
        }

        Order order = Order.builder()
                .user(user)
                .totalAmount(total)
                .status(OrderStatus.PLACED)
                .createdAt(LocalDateTime.now())
                .build();

        for (CartItem cartItem : cart.getItems()) {

            Product product = cartItem.getProduct();

            BigDecimal subtotal = product.getPrice()
                    .multiply(
                            BigDecimal.valueOf(
                                    cartItem.getQuantity()
                            )
                    );

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productName(product.getName())
                    .price(product.getPrice())
                    .quantity(cartItem.getQuantity())
                    .subtotal(subtotal)
                    .build();

            order.getItems().add(orderItem);

            product.setStock(
                    product.getStock() - cartItem.getQuantity()
            );
        }

        Order savedOrder = orderRepository.save(order);

        cart.getItems().clear();

        return toResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    @Override
    public List<OrderResponse> getMyOrders(User user) {

        return orderRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    @Override
    public OrderResponse getOrderById(
            User user,
            Long orderId
    ) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Order not found"
                        )
                );

        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException(
                    "You are not allowed to access this order"
            );
        }

        return toResponse(order);
    }

    private OrderResponse toResponse(Order order) {

        List<OrderItemResponse> items = order.getItems()
                .stream()
                .map(this::toItemResponse)
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getUser().getId(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getCreatedAt(),
                items
        );
    }

    private OrderItemResponse toItemResponse(OrderItem item) {

        return new OrderItemResponse(
                item.getProduct().getId(),
                item.getProductName(),
                item.getPrice(),
                item.getQuantity(),
                item.getSubtotal()
        );
    }
}