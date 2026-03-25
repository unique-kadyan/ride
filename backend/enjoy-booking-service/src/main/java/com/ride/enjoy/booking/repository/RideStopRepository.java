package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.RideStop;
import com.ride.enjoy.booking.entity.RideStop.StopStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RideStopRepository extends JpaRepository<RideStop, Long> {

    List<RideStop> findByRideIdOrderByStopOrderAsc(Long rideId);

    Optional<RideStop> findByRideIdAndStopOrder(Long rideId, Integer stopOrder);

    List<RideStop> findByRideIdAndStatus(Long rideId, StopStatus status);

    @Query("SELECT rs FROM RideStop rs WHERE rs.ride.id = :rideId AND rs.status = 'PENDING' ORDER BY rs.stopOrder ASC")
    List<RideStop> findPendingStopsByRideId(Long rideId);

    @Query("SELECT rs FROM RideStop rs WHERE rs.ride.id = :rideId AND rs.status IN ('PENDING', 'EN_ROUTE', 'ARRIVED', 'WAITING') ORDER BY rs.stopOrder ASC")
    List<RideStop> findActiveStopsByRideId(Long rideId);

    @Query("SELECT COUNT(rs) FROM RideStop rs WHERE rs.ride.id = :rideId AND rs.status = 'COMPLETED'")
    int countCompletedStops(Long rideId);

    @Query("SELECT rs FROM RideStop rs WHERE rs.ride.id = :rideId AND rs.status != 'COMPLETED' AND rs.status != 'SKIPPED' ORDER BY rs.stopOrder ASC")
    Optional<RideStop> findNextPendingStop(Long rideId);

    void deleteByRideId(Long rideId);
}
