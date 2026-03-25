package com.ride.enjoy.corporate.repository;

import com.ride.enjoy.corporate.entity.CorporateRide;
import com.ride.enjoy.corporate.entity.CorporateRide.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CorporateRideRepository extends JpaRepository<CorporateRide, Long> {

    Optional<CorporateRide> findByRideId(Long rideId);

    List<CorporateRide> findByCorporateIdOrderByCreatedAtDesc(Long corporateId);

    List<CorporateRide> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

    List<CorporateRide> findByCorporateIdAndInvoiceId(Long corporateId, Long invoiceId);

    List<CorporateRide> findByCorporateIdAndInvoiceIdIsNull(Long corporateId);

    List<CorporateRide> findByApprovalStatus(ApprovalStatus status);

    List<CorporateRide> findByCorporateIdAndApprovalStatus(Long corporateId, ApprovalStatus status);

    @Query("SELECT COUNT(r) FROM CorporateRide r WHERE r.employeeId = :employeeId " +
           "AND r.createdAt >= :startOfDay AND r.createdAt < :endOfDay")
    int countRidesToday(@Param("employeeId") Long employeeId,
                        @Param("startOfDay") LocalDateTime startOfDay,
                        @Param("endOfDay") LocalDateTime endOfDay);

    @Query("SELECT SUM(r.fareAmount) FROM CorporateRide r WHERE r.employeeId = :employeeId " +
           "AND r.createdAt >= :startOfDay AND r.createdAt < :endOfDay")
    BigDecimal getTotalFareToday(@Param("employeeId") Long employeeId,
                                  @Param("startOfDay") LocalDateTime startOfDay,
                                  @Param("endOfDay") LocalDateTime endOfDay);

    @Query("SELECT SUM(r.fareAmount) FROM CorporateRide r WHERE r.corporateId = :corporateId " +
           "AND r.createdAt >= :startDate AND r.createdAt < :endDate")
    BigDecimal getTotalFareForPeriod(@Param("corporateId") Long corporateId,
                                      @Param("startDate") LocalDateTime startDate,
                                      @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(r) FROM CorporateRide r WHERE r.corporateId = :corporateId " +
           "AND r.createdAt >= :startDate AND r.createdAt < :endDate")
    int countRidesForPeriod(@Param("corporateId") Long corporateId,
                            @Param("startDate") LocalDateTime startDate,
                            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT r FROM CorporateRide r WHERE r.corporateId = :corporateId " +
           "AND r.completedAt >= :startDate AND r.completedAt < :endDate AND r.invoiceId IS NULL")
    List<CorporateRide> findCompletedRidesForBilling(@Param("corporateId") Long corporateId,
                                                      @Param("startDate") LocalDateTime startDate,
                                                      @Param("endDate") LocalDateTime endDate);
}
