package com.stockwise.backend.dto;

public record TechnicianResponseDTO(
        Long id,
        String name,
        String specialty,
        String location,
        Double rating,
        String phone) {
}