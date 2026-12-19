package com.stockwise.backend.service;

import com.stockwise.backend.dto.CreateRepairRequestDTO;
import com.stockwise.backend.dto.RepairRequestResponseDTO;
import com.stockwise.backend.entity.Device;
import com.stockwise.backend.entity.RepairRequest;
import com.stockwise.backend.entity.RepairStatus;
import com.stockwise.backend.entity.Technician;
import com.stockwise.backend.exception.BadRequestException;
import com.stockwise.backend.exception.NotFoundException;
import com.stockwise.backend.repository.DeviceRepository;
import com.stockwise.backend.repository.RepairRequestRepository;
import com.stockwise.backend.repository.TechnicianRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class RepairRequestService {

    private final RepairRequestRepository repairRequestRepository;
    private final TechnicianRepository technicianRepository;
    private final DeviceRepository deviceRepository;

    public RepairRequestService(RepairRequestRepository repairRequestRepository,
                                TechnicianRepository technicianRepository,
                                DeviceRepository deviceRepository) {
        this.repairRequestRepository = repairRequestRepository;
        this.technicianRepository = technicianRepository;
        this.deviceRepository = deviceRepository;
    }

    @Transactional
    public RepairRequestResponseDTO create(CreateRepairRequestDTO dto) {
        Technician technician = technicianRepository.findById(dto.technicianId())
                .orElseThrow(() -> new NotFoundException("Technician not found with id " + dto.technicianId()));
        Device device = deviceRepository.findById(dto.deviceId())
                .orElseThrow(() -> new NotFoundException("Device not found with id " + dto.deviceId()));

        RepairRequest request = new RepairRequest();
        request.setTechnician(technician);
        request.setDevice(device);
        request.setDescription(dto.description().trim());
        request.setStatus(RepairStatus.PENDING);
        request.setCreatedAt(Instant.now());
        return toDto(repairRequestRepository.save(request));
    }

    @Transactional(readOnly = true)
    public List<RepairRequestResponseDTO> getAll() {
        return repairRequestRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public RepairRequestResponseDTO getById(Long id) {
        return toDto(find(id));
    }

    @Transactional
    public RepairRequestResponseDTO updateStatus(Long id, String status) {
        RepairRequest request = find(id);
        RepairStatus newStatus;
        try {
            newStatus = RepairStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException(
                    "Invalid status. Allowed: PENDING, ACCEPTED, IN_PROGRESS, COMPLETED, CANCELLED");
        }
        request.setStatus(newStatus);
        return toDto(repairRequestRepository.save(request));
    }

    private RepairRequest find(Long id) {
        return repairRequestRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Repair request not found with id " + id));
    }

    private RepairRequestResponseDTO toDto(RepairRequest r) {
        return new RepairRequestResponseDTO(
                r.getId(),
                r.getTechnician().getId(),
                r.getTechnician().getName(),
                r.getDevice().getId(),
                r.getDevice().getManufacturer() + " " + r.getDevice().getModel(),
                r.getDescription(),
                r.getStatus().name(),
                r.getCreatedAt());
    }
}