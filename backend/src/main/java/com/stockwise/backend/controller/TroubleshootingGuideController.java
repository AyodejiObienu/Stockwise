package com.stockwise.backend.controller;

import com.stockwise.backend.dto.GuideResponseDTO;
import com.stockwise.backend.service.TroubleshootingGuideService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/troubleshooting-guides")
public class TroubleshootingGuideController {

    private final TroubleshootingGuideService guideService;

    public TroubleshootingGuideController(TroubleshootingGuideService guideService) {
        this.guideService = guideService;
    }

    @GetMapping
    public List<GuideResponseDTO> search(@RequestParam(required = false) String category,
                                         @RequestParam(required = false) String q) {
        return guideService.search(category, q);
    }

    @GetMapping("/{id}")
    public GuideResponseDTO getById(@PathVariable Long id) {
        return guideService.getById(id);
    }
}