package com.stockwise.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateRepairStatusDTO(@NotBlank String status) {
}