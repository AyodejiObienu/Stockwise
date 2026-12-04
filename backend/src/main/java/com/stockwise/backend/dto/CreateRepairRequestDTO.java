package com.stockwise.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateRepairRequestDTO(
        @NotNull Long technicianId,
        @NotNull Long deviceId,
        @NotBlank @Size(max = 1000) String description) {
}