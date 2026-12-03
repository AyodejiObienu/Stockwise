package com.stockwise.backend.service;

import com.stockwise.backend.dto.DeviceResponseDTO;
import com.stockwise.backend.entity.Device;
import com.stockwise.backend.exception.NotFoundException;
import com.stockwise.backend.repository.DeviceRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeviceServiceTest {

    @Mock
    private DeviceRepository deviceRepository;

    @InjectMocks
    private DeviceService deviceService;

    @Test
    void getDeviceById_returnsDto_whenDeviceExists() {
        Device device = new Device();
        device.setId(1L);
        device.setManufacturer("Samsung");
        device.setModel("Galaxy A15");
        device.setCategory("Smartphone");
        when(deviceRepository.findById(1L)).thenReturn(Optional.of(device));

        DeviceResponseDTO result = deviceService.getDeviceById(1L);

        assertEquals("Samsung", result.manufacturer());
        assertEquals("Galaxy A15", result.model());
        assertEquals("Smartphone", result.category());
    }

    @Test
    void getDeviceById_throwsNotFound_whenDeviceMissing() {
        when(deviceRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> deviceService.getDeviceById(99L));
    }
}