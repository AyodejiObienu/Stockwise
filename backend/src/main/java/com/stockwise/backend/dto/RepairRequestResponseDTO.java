package com.stockwise.backend.dto;

import java.time.Instant;

public record RepairRequestResponseDTO(
        Long id,
        Long technicianId,
        String technicianName,
        Long deviceId,
        String deviceName,
        String description,
        String status,
        Instant createdAt) {
}