package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.OutstationBooking;
import com.ride.enjoy.booking.enums.OutstationBookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface OutstationBookingRepository extends JpaRepository<OutstationBooking, Long> {

    List<OutstationBooking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<OutstationBooking> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    List<OutstationBooking> findByStatusOrderByDepartureDateAsc(OutstationBookingStatus status);

    List<OutstationBooking> findByStatusInOrderByDepartureDateAsc(List<OutstationBookingStatus> statuses);

    @Query("SELECT b FROM OutstationBooking b WHERE b.status = :status AND b.departureDate = :date")
    List<OutstationBooking> findByStatusAndDepartureDate(
            @Param("status") OutstationBookingStatus status,
            @Param("date") LocalDate date);

    @Query("SELECT b FROM OutstationBooking b WHERE b.status IN :statuses AND b.driverId IS NULL " +
           "AND b.departureDate >= :fromDate ORDER BY b.departureDate ASC")
    List<OutstationBooking> findPendingBookingsForDriverAssignment(
            @Param("statuses") List<OutstationBookingStatus> statuses,
            @Param("fromDate") LocalDate fromDate);

    @Query("SELECT b FROM OutstationBooking b WHERE b.userId = :userId AND b.status IN :statuses")
    List<OutstationBooking> findByUserIdAndStatusIn(
            @Param("userId") Long userId,
            @Param("statuses") List<OutstationBookingStatus> statuses);

    @Query("SELECT COUNT(b) FROM OutstationBooking b WHERE b.departureDate = :date AND b.status IN :statuses")
    long countByDepartureDateAndStatusIn(
            @Param("date") LocalDate date,
            @Param("statuses") List<OutstationBookingStatus> statuses);

    List<OutstationBooking> findByDepartureDateBetweenOrderByDepartureDateAsc(LocalDate from, LocalDate to);
}
