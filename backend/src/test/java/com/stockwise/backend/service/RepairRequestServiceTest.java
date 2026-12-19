package com.stockwise.backend.service;

import com.stockwise.backend.entity.RepairRequest;
import com.stockwise.backend.exception.BadRequestException;
import com.stockwise.backend.repository.DeviceRepository;
import com.stockwise.backend.repository.RepairRequestRepository;
import com.stockwise.backend.repository.TechnicianRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RepairRequestServiceTest {

    @Mock
    private RepairRequestRepository repairRequestRepository;

    @Mock
    private TechnicianRepository technicianRepository;

    @Mock
    private DeviceRepository deviceRepository;

    @InjectMocks
    private RepairRequestService repairRequestService;

    @Test
    void updateStatus_rejectsUnknownStatus() {
        when(repairRequestRepository.findById(1L)).thenReturn(Optional.of(new RepairRequest()));

        assertThrows(BadRequestException.class, () -> repairRequestService.updateStatus(1L, "FLYING"));
    }
}