package com.stockwise.backend.repository;

import com.stockwise.backend.entity.TroubleshootingGuide;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TroubleshootingGuideRepository extends JpaRepository<TroubleshootingGuide, Long> {

    @Query("select g from TroubleshootingGuide g "
            + "where (:category = '' or lower(g.category) = lower(:category)) "
            + "and (lower(g.title) like lower(concat('%', :q, '%')) "
            + "or lower(g.description) like lower(concat('%', :q, '%')))")
    List<TroubleshootingGuide> search(@Param("category") String category, @Param("q") String q);
}