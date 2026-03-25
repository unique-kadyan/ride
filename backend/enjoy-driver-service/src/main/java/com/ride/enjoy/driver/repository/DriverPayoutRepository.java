package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.DriverPayout;
import com.ride.enjoy.driver.enums.PayoutStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DriverPayoutRepository extends JpaRepository<DriverPayout, Long> {

    List<DriverPayout> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    Page<DriverPayout> findByDriverIdOrderByCreatedAtDesc(Long driverId, Pageable pageable);

    List<DriverPayout> findByDriverIdAndStatus(Long driverId, PayoutStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM DriverPayout p " +
           "WHERE p.driverId = :driverId AND p.status IN ('PENDING', 'PROCESSING')")
    BigDecimal getPendingPayoutAmount(@Param("driverId") Long driverId);

    @Query("SELECT p FROM DriverPayout p WHERE p.status = 'PENDING' " +
           "AND p.scheduledAt <= :now ORDER BY p.scheduledAt ASC")
    List<DriverPayout> findPayoutsToProcess(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(p) FROM DriverPayout p WHERE p.driverId = :driverId " +
           "AND p.isInstantPayout = true AND p.createdAt >= :since")
    Long countInstantPayoutsSince(@Param("driverId") Long driverId, @Param("since") LocalDateTime since);

    List<DriverPayout> findByStatusAndScheduledAtBefore(PayoutStatus status, LocalDateTime dateTime);
}
