package com.ride.enjoy.pricing.repository;

import com.ride.enjoy.pricing.entity.SurgeZone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SurgeZoneRepository extends JpaRepository<SurgeZone, Long> {

    @Query("SELECT s FROM SurgeZone s WHERE s.isActive = true " +
           "AND (s.expiresAt IS NULL OR s.expiresAt > :now) " +
           "AND (6371 * acos(cos(radians(:lat)) * cos(radians(s.centerLatitude)) " +
           "* cos(radians(s.centerLongitude) - radians(:lng)) + sin(radians(:lat)) " +
           "* sin(radians(s.centerLatitude)))) < s.radiusKm " +
           "ORDER BY s.surgeMultiplier DESC")
    List<SurgeZone> findActiveSurgeZonesAtLocation(
            @Param("lat") Double latitude,
            @Param("lng") Double longitude,
            @Param("now") LocalDateTime now);
}
