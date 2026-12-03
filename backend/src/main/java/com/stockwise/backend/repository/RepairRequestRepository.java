package com.stockwise.backend.repository;

import com.stockwise.backend.entity.RepairRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairRequestRepository extends JpaRepository<RepairRequest, Long> {

    List<RepairRequest> findAllByOrderByCreatedAtDesc();
}