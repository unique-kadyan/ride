package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.SafetyIncident;
import com.ride.enjoy.booking.entity.SafetyIncident.IncidentStatus;
import com.ride.enjoy.booking.entity.SafetyIncident.IncidentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SafetyIncidentRepository extends JpaRepository<SafetyIncident, Long> {

    List<SafetyIncident> findByStatusInOrderByReportedAtDesc(List<IncidentStatus> statuses);

    List<SafetyIncident> findByReporterIdOrderByReportedAtDesc(Long reporterId);

    List<SafetyIncident> findByRideId(Long rideId);

    List<SafetyIncident> findByReportedDriverId(Long driverId);

    List<SafetyIncident> findByReportedUserId(Long userId);

    List<SafetyIncident> findByTypeAndStatusIn(IncidentType type, List<IncidentStatus> statuses);

    long countByStatus(IncidentStatus status);

    long countByReportedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT i FROM SafetyIncident i WHERE i.status NOT IN ('RESOLVED', 'DISMISSED') ORDER BY i.severity DESC, i.reportedAt ASC")
    List<SafetyIncident> findOpenIncidentsByPriority();

    @Query("SELECT i.type, COUNT(i) FROM SafetyIncident i WHERE i.reportedAt BETWEEN :start AND :end GROUP BY i.type")
    List<Object[]> getIncidentTypeStats(LocalDateTime start, LocalDateTime end);
}
