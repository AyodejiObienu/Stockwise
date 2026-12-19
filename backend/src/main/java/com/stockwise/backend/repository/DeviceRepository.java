package com.stockwise.backend.repository;

import com.stockwise.backend.entity.Device;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DeviceRepository extends JpaRepository<Device, Long> {

    List<Device> findByCategoryIgnoreCase(String category);
}