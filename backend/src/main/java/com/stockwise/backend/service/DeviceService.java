package com.stockwise.backend.service;

import com.stockwise.backend.dto.DeviceResponseDTO;
import com.stockwise.backend.entity.Device;
import com.stockwise.backend.exception.NotFoundException;
import com.stockwise.backend.repository.DeviceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public DeviceService(DeviceRepository deviceRepository) {
        this.deviceRepository = deviceRepository;
    }

    public List<DeviceResponseDTO> getDevices(String category) {
        List<Device> devices = (category == null || category.isBlank())
                ? deviceRepository.findAll()
                : deviceRepository.findByCategoryIgnoreCase(category);
        return devices.stream().map(this::toDto).toList();
    }

    public DeviceResponseDTO getDeviceById(Long id) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Device not found with id " + id));
        return toDto(device);
    }

    private DeviceResponseDTO toDto(Device device) {
        return new DeviceResponseDTO(
                device.getId(),
                device.getManufacturer(),
                device.getModel(),
                device.getCategory());
    }
}