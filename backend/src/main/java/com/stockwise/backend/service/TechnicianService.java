package com.stockwise.backend.service;

import com.stockwise.backend.dto.TechnicianResponseDTO;
import com.stockwise.backend.entity.Technician;
import com.stockwise.backend.exception.NotFoundException;
import com.stockwise.backend.repository.TechnicianRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TechnicianService {

    private final TechnicianRepository technicianRepository;

    public TechnicianService(TechnicianRepository technicianRepository) {
        this.technicianRepository = technicianRepository;
    }

    public List<TechnicianResponseDTO> search(String specialty, String location) {
        String specialtyValue = specialty == null ? "" : specialty.trim();
        String locationValue = location == null ? "" : location.trim();
        return technicianRepository.search(specialtyValue, locationValue).stream().map(this::toDto).toList();
    }

    public TechnicianResponseDTO getById(Long id) {
        Technician technician = technicianRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Technician not found with id " + id));
        return toDto(technician);
    }

    private TechnicianResponseDTO toDto(Technician t) {
        return new TechnicianResponseDTO(t.getId(), t.getName(), t.getSpecialty(),
                t.getLocation(), t.getRating(), t.getPhone());
    }
}