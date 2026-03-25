package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.Ride;
import com.ride.enjoy.common.enums.RideStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {

    List<Ride> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Ride> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    List<Ride> findByStatus(RideStatus status);

    Optional<Ride> findByUserIdAndStatusIn(Long userId, List<RideStatus> statuses);

    Optional<Ride> findByDriverIdAndStatusIn(Long driverId, List<RideStatus> statuses);

    List<Ride> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    long countByStatusAndCreatedAtBetween(RideStatus status, LocalDateTime start, LocalDateTime end);

    // Scheduled ride queries
    List<Ride> findByUserIdAndScheduledTrueAndStatus(Long userId, RideStatus status);

    @org.springframework.data.jpa.repository.Query(
        "SELECT r FROM Ride r WHERE r.scheduled = true AND r.status = 'SCHEDULED' " +
        "AND r.scheduledPickupTime BETWEEN :start AND :end"
    )
    List<Ride> findScheduledRidesBetween(LocalDateTime start, LocalDateTime end);

    @org.springframework.data.jpa.repository.Query(
        "SELECT r FROM Ride r WHERE r.scheduled = true AND r.status = 'SCHEDULED' " +
        "AND r.scheduledPickupTime <= :threshold AND r.driverNotifiedForScheduled = false"
    )
    List<Ride> findScheduledRidesReadyForAssignment(LocalDateTime threshold);

    @org.springframework.data.jpa.repository.Query(
        "SELECT r FROM Ride r WHERE r.scheduled = true AND r.status = 'SCHEDULED' " +
        "AND r.scheduledPickupTime <= :threshold AND r.scheduledReminderSentAt IS NULL"
    )
    List<Ride> findScheduledRidesNeedingReminder(LocalDateTime threshold);

    List<Ride> findByScheduledTrueAndStatusOrderByScheduledPickupTimeAsc(RideStatus status);
}
