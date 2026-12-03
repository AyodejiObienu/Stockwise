package com.stockwise.backend.service;

import com.stockwise.backend.dto.GuideResponseDTO;
import com.stockwise.backend.entity.TroubleshootingGuide;
import com.stockwise.backend.exception.NotFoundException;
import com.stockwise.backend.repository.TroubleshootingGuideRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TroubleshootingGuideService {

    private final TroubleshootingGuideRepository guideRepository;

    public TroubleshootingGuideService(TroubleshootingGuideRepository guideRepository) {
        this.guideRepository = guideRepository;
    }

    @Transactional(readOnly = true)
    public List<GuideResponseDTO> search(String category, String q) {
        String categoryValue = category == null ? "" : category.trim();
        String queryValue = q == null ? "" : q.trim();
        return guideRepository.search(categoryValue, queryValue).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public GuideResponseDTO getById(Long id) {
        TroubleshootingGuide guide = guideRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Troubleshooting guide not found with id " + id));
        return toDto(guide);
    }

    private GuideResponseDTO toDto(TroubleshootingGuide guide) {
        List<GuideResponseDTO.Cause> causes = guide.getCauses().stream()
                .map(c -> new GuideResponseDTO.Cause(c.getCause(), c.getSolution()))
                .toList();
        List<GuideResponseDTO.Step> steps = guide.getSteps().stream()
                .map(s -> new GuideResponseDTO.Step(s.getStepNumber(), s.getInstruction()))
                .toList();
        return new GuideResponseDTO(guide.getId(), guide.getTitle(), guide.getDescription(),
                guide.getCategory(), guide.getDifficulty(), guide.getEstimatedMinutes(), causes, steps);
    }
}