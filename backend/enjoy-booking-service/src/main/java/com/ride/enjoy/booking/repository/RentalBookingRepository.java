package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.RentalBooking;
import com.ride.enjoy.booking.entity.RentalBooking.RentalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RentalBookingRepository extends JpaRepository<RentalBooking, Long> {

    List<RentalBooking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<RentalBooking> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    List<RentalBooking> findByStatus(RentalStatus status);

    Optional<RentalBooking> findByUserIdAndStatusIn(Long userId, List<RentalStatus> statuses);

    Optional<RentalBooking> findByDriverIdAndStatusIn(Long driverId, List<RentalStatus> statuses);

    List<RentalBooking> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    long countByStatusAndCreatedAtBetween(RentalStatus status, LocalDateTime start, LocalDateTime end);

    @Query("SELECT rb FROM RentalBooking rb WHERE rb.status IN :statuses ORDER BY rb.createdAt DESC")
    List<RentalBooking> findActiveRentals(List<RentalStatus> statuses);

    @Query("SELECT rb FROM RentalBooking rb WHERE rb.status = 'IN_PROGRESS' AND rb.scheduledEndTime < :threshold")
    List<RentalBooking> findRentalsExceedingScheduledEnd(LocalDateTime threshold);

    @Query("SELECT SUM(rb.totalFare) FROM RentalBooking rb WHERE rb.status = 'COMPLETED' AND rb.actualEndTime BETWEEN :start AND :end")
    java.math.BigDecimal calculateRevenueBetween(LocalDateTime start, LocalDateTime end);

    long countByStatus(RentalStatus status);

    @Query("SELECT COUNT(rb) FROM RentalBooking rb WHERE rb.status = 'COMPLETED' AND rb.actualEndTime BETWEEN :start AND :end")
    long countCompletedBetween(LocalDateTime start, LocalDateTime end);
}
