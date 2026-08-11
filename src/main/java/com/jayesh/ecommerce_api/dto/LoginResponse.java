package com.jayesh.ecommerce_api.dto;

public record LoginResponse(
        String token,
        String tokenType
) {
}
