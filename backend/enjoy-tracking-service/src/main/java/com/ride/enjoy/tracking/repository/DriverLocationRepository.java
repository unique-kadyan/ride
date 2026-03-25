package com.ride.enjoy.tracking.repository;

import com.ride.enjoy.tracking.entity.DriverLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DriverLocationRepository extends JpaRepository<DriverLocation, UUID> {

    Optional<DriverLocation> findTopByDriverIdOrderByTimestampDesc(UUID driverId);

    List<DriverLocation> findByDriverIdOrderByTimestampDesc(UUID driverId);

    List<DriverLocation> findByDriverIdAndTimestampBetweenOrderByTimestampAsc(
        UUID driverId, Instant startTime, Instant endTime);

    @Query("SELECT dl FROM DriverLocation dl WHERE dl.driverId = :driverId " +
           "AND dl.timestamp >= :since ORDER BY dl.timestamp DESC")
    List<DriverLocation> findRecentLocations(
        @Param("driverId") UUID driverId,
        @Param("since") Instant since);

    @Query("SELECT dl FROM DriverLocation dl WHERE dl.activeRideId = :rideId " +
           "ORDER BY dl.timestamp DESC")
    List<DriverLocation> findByRideId(@Param("rideId") UUID rideId);

    void deleteByDriverIdAndTimestampBefore(UUID driverId, Instant before);
}
