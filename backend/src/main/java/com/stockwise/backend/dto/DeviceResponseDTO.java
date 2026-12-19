package com.stockwise.backend.dto;

public record DeviceResponseDTO(
        Long id,
        String manufacturer,
        String model,
        String category) {
}