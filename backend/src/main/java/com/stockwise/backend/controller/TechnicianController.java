package com.stockwise.backend.controller;

import com.stockwise.backend.dto.TechnicianResponseDTO;
import com.stockwise.backend.service.TechnicianService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/technicians")
public class TechnicianController {

    private final TechnicianService technicianService;

    public TechnicianController(TechnicianService technicianService) {
        this.technicianService = technicianService;
    }

    @GetMapping
    public List<TechnicianResponseDTO> search(@RequestParam(required = false) String specialty,
                                              @RequestParam(required = false) String location) {
        return technicianService.search(specialty, location);
    }

    @GetMapping("/{id}")
    public TechnicianResponseDTO getById(@PathVariable Long id) {
        return technicianService.getById(id);
    }
}