package com.jayesh.ecommerce_api.service.impl;

import com.jayesh.ecommerce_api.dto.OrderResponse;
import com.jayesh.ecommerce_api.entity.Cart;
import com.jayesh.ecommerce_api.entity.CartItem;
import com.jayesh.ecommerce_api.entity.Order;
import com.jayesh.ecommerce_api.entity.OrderStatus;
import com.jayesh.ecommerce_api.entity.Product;
import com.jayesh.ecommerce_api.entity.Role;
import com.jayesh.ecommerce_api.entity.User;
import com.jayesh.ecommerce_api.repository.CartRepository;
import com.jayesh.ecommerce_api.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CartRepository cartRepository;

    @InjectMocks
    private OrderServiceImpl orderService;

    @Test
    void placeOrder_calculatesTotalReducesStockAndClearsCart() {
        User user = User.builder().id(1L).email("user@test.com").role(Role.USER).build();
        Product product = Product.builder()
                .id(10L)
                .name("Keyboard")
                .price(new BigDecimal("49.50"))
                .stock(5)
                .build();
        Cart cart = Cart.builder().id(100L).user(user).items(new ArrayList<>()).build();
        CartItem item = CartItem.builder().id(1L).cart(cart).product(product).quantity(2).build();
        cart.getItems().add(item);

        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.placeOrder(user);

        assertEquals(new BigDecimal("99.00"), response.totalAmount());
        assertEquals(OrderStatus.PLACED, response.status());
        assertEquals(3, product.getStock());
        assertTrue(cart.getItems().isEmpty());
        verify(orderRepository).save(any(Order.class));
    }

    @Test
    void placeOrder_rejectsEmptyCart() {
        User user = User.builder().id(1L).email("user@test.com").role(Role.USER).build();
        Cart cart = Cart.builder().id(100L).user(user).items(new ArrayList<>()).build();

        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));

        assertThrows(IllegalArgumentException.class, () -> orderService.placeOrder(user));
        verify(orderRepository, never()).save(any());
    }

    @Test
    void placeOrder_rejectsInsufficientStockAndSavesNothing() {
        User user = User.builder().id(1L).email("user@test.com").role(Role.USER).build();
        Product product = Product.builder()
                .id(10L)
                .name("Mouse")
                .price(new BigDecimal("25.00"))
                .stock(1)
                .build();
        Cart cart = Cart.builder().id(100L).user(user).items(new ArrayList<>()).build();
        CartItem item = CartItem.builder().id(1L).cart(cart).product(product).quantity(3).build();
        cart.getItems().add(item);

        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));

        assertThrows(IllegalArgumentException.class, () -> orderService.placeOrder(user));
        assertEquals(1, product.getStock());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void getOrderById_rejectsAnotherUsersOrder() {
        User owner = User.builder().id(1L).email("owner@test.com").role(Role.USER).build();
        User otherUser = User.builder().id(2L).email("other@test.com").role(Role.USER).build();
        Order order = Order.builder().id(50L).user(owner).build();

        when(orderRepository.findById(50L)).thenReturn(Optional.of(order));

        assertThrows(IllegalArgumentException.class, () -> orderService.getOrderById(otherUser, 50L));
    }
}
