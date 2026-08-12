package com.jayesh.ecommerce_api.service;

import com.jayesh.ecommerce_api.dto.OrderResponse;
import com.jayesh.ecommerce_api.entity.User;

import java.util.List;

public interface OrderService {

    OrderResponse placeOrder(User user);

    List<OrderResponse> getMyOrders(User user);

    OrderResponse getOrderById(User user, Long orderId);
}