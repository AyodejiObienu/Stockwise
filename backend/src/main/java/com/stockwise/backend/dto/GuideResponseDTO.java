package com.stockwise.backend.dto;

import java.util.List;

public record GuideResponseDTO(
        Long id,
        String title,
        String description,
        String category,
        String difficulty,
        Integer estimatedMinutes,
        List<Cause> causes,
        List<Step> steps) {

    public record Cause(String cause, String solution) {
    }

    public record Step(Integer stepNumber, String instruction) {
    }
}