package com.jayesh.ecommerce_api.dto;

import com.jayesh.ecommerce_api.entity.Role;

public record UserResponse(
        Long id,
        String name,
        String email,
        Role role
) {
}
