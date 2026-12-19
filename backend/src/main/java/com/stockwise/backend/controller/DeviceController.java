package com.stockwise.backend.controller;

import com.stockwise.backend.dto.DeviceResponseDTO;
import com.stockwise.backend.service.DeviceService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/devices")
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @GetMapping
    public List<DeviceResponseDTO> getDevices(@RequestParam(required = false) String category) {
        return deviceService.getDevices(category);
    }

    @GetMapping("/{id}")
    public DeviceResponseDTO getDevice(@PathVariable Long id) {
        return deviceService.getDeviceById(id);
    }
}