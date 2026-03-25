package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.DriverReferral;
import com.ride.enjoy.driver.enums.DriverReferralStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverReferralRepository extends JpaRepository<DriverReferral, Long> {

    List<DriverReferral> findByReferrerIdOrderByCreatedAtDesc(Long referrerId);

    Optional<DriverReferral> findByRefereeId(Long refereeId);

    Optional<DriverReferral> findByRefereeIdAndStatusIn(Long refereeId, List<DriverReferralStatus> statuses);

    List<DriverReferral> findByReferrerIdAndStatus(Long referrerId, DriverReferralStatus status);

    long countByReferrerIdAndStatus(Long referrerId, DriverReferralStatus status);

    long countByReferrerId(Long referrerId);

    boolean existsByRefereeId(Long refereeId);

    @Query("SELECT COUNT(r) FROM DriverReferral r WHERE r.referrerId = :referrerId AND r.status = 'COMPLETED'")
    long countCompletedReferrals(@Param("referrerId") Long referrerId);

    @Query("SELECT r FROM DriverReferral r WHERE r.status IN ('PENDING', 'IN_PROGRESS') AND r.createdAt < :expiryDate")
    List<DriverReferral> findExpiredPendingReferrals(@Param("expiryDate") LocalDateTime expiryDate);
}
