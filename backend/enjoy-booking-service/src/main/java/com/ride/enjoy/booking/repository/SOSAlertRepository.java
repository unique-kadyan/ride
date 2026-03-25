package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.SOSAlert;
import com.ride.enjoy.booking.entity.SOSAlert.SOSStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SOSAlertRepository extends JpaRepository<SOSAlert, Long> {

    List<SOSAlert> findByStatusInOrderByTriggeredAtDesc(List<SOSStatus> statuses);

    List<SOSAlert> findByUserIdOrderByTriggeredAtDesc(Long userId);

    Optional<SOSAlert> findByRideIdAndStatusIn(Long rideId, List<SOSStatus> statuses);

    List<SOSAlert> findByTriggeredAtBetweenOrderByTriggeredAtDesc(LocalDateTime start, LocalDateTime end);

    long countByStatus(SOSStatus status);

    long countByTriggeredAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT s FROM SOSAlert s WHERE s.status IN ('ACTIVE', 'RESPONDING') ORDER BY s.triggeredAt DESC")
    List<SOSAlert> findActiveAlerts();

    @Query("SELECT s FROM SOSAlert s WHERE s.status = 'ACTIVE' AND s.triggeredAt < :threshold")
    List<SOSAlert> findStaleActiveAlerts(LocalDateTime threshold);
}
