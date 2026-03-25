package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.DriverIncentiveProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverIncentiveProgressRepository extends JpaRepository<DriverIncentiveProgress, Long> {

    List<DriverIncentiveProgress> findByDriverId(Long driverId);

    Optional<DriverIncentiveProgress> findByDriverIdAndIncentiveId(Long driverId, Long incentiveId);

    List<DriverIncentiveProgress> findByDriverIdAndCompletedTrue(Long driverId);

    List<DriverIncentiveProgress> findByDriverIdAndClaimedAtIsNull(Long driverId);

    @Query("SELECT dip FROM DriverIncentiveProgress dip " +
           "WHERE dip.driverId = :driverId AND dip.completed = true AND dip.claimedAt IS NULL")
    List<DriverIncentiveProgress> findClaimableByDriverId(@Param("driverId") Long driverId);

    @Query("SELECT dip FROM DriverIncentiveProgress dip " +
           "JOIN FETCH dip.incentive i " +
           "WHERE dip.driverId = :driverId " +
           "AND i.active = true " +
           "AND CURRENT_DATE >= i.startDate AND CURRENT_DATE <= i.endDate")
    List<DriverIncentiveProgress> findActiveProgressByDriverId(@Param("driverId") Long driverId);

    @Query("SELECT COUNT(DISTINCT dip.driverId) FROM DriverIncentiveProgress dip " +
           "WHERE dip.incentiveId = :incentiveId")
    Long countParticipantsByIncentiveId(@Param("incentiveId") Long incentiveId);

    @Query("SELECT COUNT(dip) FROM DriverIncentiveProgress dip " +
           "WHERE dip.incentiveId = :incentiveId AND dip.completed = true")
    Long countCompletedByIncentiveId(@Param("incentiveId") Long incentiveId);

    @Query("SELECT COUNT(dip) FROM DriverIncentiveProgress dip " +
           "WHERE dip.incentiveId = :incentiveId AND dip.claimedAt IS NOT NULL")
    Long countClaimedByIncentiveId(@Param("incentiveId") Long incentiveId);

    @Query("SELECT SUM(dip.bonusEarned) FROM DriverIncentiveProgress dip " +
           "WHERE dip.incentiveId = :incentiveId AND dip.claimedAt IS NOT NULL")
    java.math.BigDecimal sumBonusPaidByIncentiveId(@Param("incentiveId") Long incentiveId);

    @Query("SELECT dip FROM DriverIncentiveProgress dip " +
           "WHERE dip.driverId = :driverId " +
           "AND dip.claimedAt >= :startDate AND dip.claimedAt <= :endDate")
    List<DriverIncentiveProgress> findClaimedInDateRange(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);
}
