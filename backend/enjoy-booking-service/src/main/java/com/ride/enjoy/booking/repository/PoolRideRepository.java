package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.PoolRide;
import com.ride.enjoy.common.enums.RideStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PoolRideRepository extends JpaRepository<PoolRide, Long> {

    List<PoolRide> findByStatus(RideStatus status);

    List<PoolRide> findByDriverId(Long driverId);

    /**
     * Find active pool rides that can accept more passengers within a geographic area.
     * Uses bounding box for initial filtering, then checks direction compatibility.
     */
    @Query("SELECT p FROM PoolRide p WHERE p.status IN :statuses " +
           "AND p.currentPassengers < p.maxPassengers " +
           "AND p.createdAt > :cutoffTime " +
           "AND p.minLatitude <= :maxLat AND p.maxLatitude >= :minLat " +
           "AND p.minLongitude <= :maxLng AND p.maxLongitude >= :minLng")
    List<PoolRide> findMatchingPools(
            @Param("statuses") List<RideStatus> statuses,
            @Param("cutoffTime") LocalDateTime cutoffTime,
            @Param("minLat") Double minLat,
            @Param("maxLat") Double maxLat,
            @Param("minLng") Double minLng,
            @Param("maxLng") Double maxLng
    );

    /**
     * Find pool rides created within matching window that are going in similar direction.
     */
    @Query("SELECT p FROM PoolRide p WHERE p.status IN ('REQUESTED', 'SEARCHING_DRIVER') " +
           "AND p.currentPassengers < p.maxPassengers " +
           "AND p.createdAt > :cutoffTime " +
           "AND ABS(p.routeDirection - :direction) < :directionTolerance")
    List<PoolRide> findByDirectionWithinWindow(
            @Param("cutoffTime") LocalDateTime cutoffTime,
            @Param("direction") Double direction,
            @Param("directionTolerance") Double directionTolerance
    );

    /**
     * Find active pool rides for a specific user (via PoolPassenger).
     */
    @Query("SELECT p FROM PoolRide p JOIN p.passengers pp WHERE pp.userId = :userId " +
           "AND p.status IN :statuses")
    List<PoolRide> findActivePoolsForUser(
            @Param("userId") Long userId,
            @Param("statuses") List<RideStatus> statuses
    );

    /**
     * Find pool ride by user and active status.
     */
    @Query("SELECT p FROM PoolRide p JOIN p.passengers pp WHERE pp.userId = :userId " +
           "AND p.status IN :statuses")
    Optional<PoolRide> findActivePoolByUser(
            @Param("userId") Long userId,
            @Param("statuses") List<RideStatus> statuses
    );

    /**
     * Count pools created in a time range (for analytics).
     */
    long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    /**
     * Find pools ready for driver assignment.
     */
    @Query("SELECT p FROM PoolRide p WHERE p.status = 'REQUESTED' " +
           "AND p.driverId IS NULL " +
           "AND (p.currentPassengers >= 2 OR p.createdAt < :timeout)")
    List<PoolRide> findPoolsReadyForDriverAssignment(@Param("timeout") LocalDateTime timeout);

    /**
     * Find completed pools for calculating savings metrics.
     */
    @Query("SELECT p FROM PoolRide p WHERE p.status = 'COMPLETED' " +
           "AND p.completedAt BETWEEN :start AND :end")
    List<PoolRide> findCompletedPoolsBetween(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );
}
