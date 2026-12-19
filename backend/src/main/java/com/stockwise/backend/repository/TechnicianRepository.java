package com.stockwise.backend.repository;

import com.stockwise.backend.entity.Technician;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TechnicianRepository extends JpaRepository<Technician, Long> {

    @Query("select t from Technician t "
            + "where (:specialty = '' or lower(t.specialty) like lower(concat('%', :specialty, '%'))) "
            + "and (:location = '' or lower(t.location) like lower(concat('%', :location, '%'))) "
            + "order by t.rating desc")
    List<Technician> search(@Param("specialty") String specialty, @Param("location") String location);
}