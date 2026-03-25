package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.Referral;
import com.ride.enjoy.user.enums.ReferralStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReferralRepository extends JpaRepository<Referral, Long> {

    List<Referral> findByReferrerIdOrderByCreatedAtDesc(Long referrerId);

    List<Referral> findByRefereeId(Long refereeId);

    Optional<Referral> findByRefereeIdAndStatus(Long refereeId, ReferralStatus status);

    List<Referral> findByReferrerIdAndStatus(Long referrerId, ReferralStatus status);

    long countByReferrerIdAndStatus(Long referrerId, ReferralStatus status);

    long countByReferrerId(Long referrerId);

    boolean existsByRefereeId(Long refereeId);

    @Query("SELECT COUNT(r) FROM Referral r WHERE r.referrerId = :referrerId AND r.status = 'COMPLETED'")
    long countCompletedReferrals(@Param("referrerId") Long referrerId);

    @Query("SELECT r FROM Referral r WHERE r.status = 'PENDING' AND r.createdAt < :expiryDate")
    List<Referral> findExpiredPendingReferrals(@Param("expiryDate") LocalDateTime expiryDate);

    @Query("SELECT r FROM Referral r WHERE r.createdAt BETWEEN :startDate AND :endDate")
    List<Referral> findReferralsBetweenDates(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
}
