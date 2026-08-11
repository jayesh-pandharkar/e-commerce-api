package com.jayesh.ecommerce_api.service;

import com.jayesh.ecommerce_api.dto.LoginRequest;
import com.jayesh.ecommerce_api.dto.LoginResponse;
import com.jayesh.ecommerce_api.dto.RegisterRequest;
import com.jayesh.ecommerce_api.dto.UserResponse;

public interface AuthService {
    UserResponse register(RegisterRequest request);
    LoginResponse login(LoginRequest request);
}
