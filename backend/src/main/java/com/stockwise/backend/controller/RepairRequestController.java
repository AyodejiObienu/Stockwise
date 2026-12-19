package com.stockwise.backend.controller;

import com.stockwise.backend.dto.CreateRepairRequestDTO;
import com.stockwise.backend.dto.RepairRequestResponseDTO;
import com.stockwise.backend.dto.UpdateRepairStatusDTO;
import com.stockwise.backend.service.RepairRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/repair-requests")
public class RepairRequestController {

    private final RepairRequestService repairRequestService;

    public RepairRequestController(RepairRequestService repairRequestService) {
        this.repairRequestService = repairRequestService;
    }

    @GetMapping
    public List<RepairRequestResponseDTO> getAll() {
        return repairRequestService.getAll();
    }

    @GetMapping("/{id}")
    public RepairRequestResponseDTO getById(@PathVariable Long id) {
        return repairRequestService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RepairRequestResponseDTO create(@Valid @RequestBody CreateRepairRequestDTO dto) {
        return repairRequestService.create(dto);
    }

    @PutMapping("/{id}/status")
    public RepairRequestResponseDTO updateStatus(@PathVariable Long id,
                                                 @Valid @RequestBody UpdateRepairStatusDTO dto) {
        return repairRequestService.updateStatus(id, dto.status());
    }
}