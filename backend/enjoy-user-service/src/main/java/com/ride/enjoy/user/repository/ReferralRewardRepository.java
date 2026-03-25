package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.ReferralReward;
import com.ride.enjoy.user.enums.RewardStatus;
import com.ride.enjoy.user.enums.RewardType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReferralRewardRepository extends JpaRepository<ReferralReward, Long> {

    List<ReferralReward> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ReferralReward> findByUserIdAndStatus(Long userId, RewardStatus status);

    List<ReferralReward> findByReferralId(Long referralId);

    Optional<ReferralReward> findByUserIdAndReferralIdAndType(Long userId, Long referralId, RewardType type);

    @Query("SELECT COALESCE(SUM(r.amount), 0) FROM ReferralReward r WHERE r.userId = :userId AND r.status = 'CREDITED'")
    BigDecimal getTotalEarnings(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(r.amount), 0) FROM ReferralReward r WHERE r.userId = :userId AND r.status = 'PENDING'")
    BigDecimal getPendingEarnings(@Param("userId") Long userId);

    @Query("SELECT r FROM ReferralReward r WHERE r.status = 'PENDING' AND r.expiresAt < :now")
    List<ReferralReward> findExpiredRewards(@Param("now") LocalDateTime now);

    @Query("SELECT COALESCE(SUM(r.amount), 0) FROM ReferralReward r WHERE r.status = 'CREDITED' AND r.creditedAt BETWEEN :startDate AND :endDate")
    BigDecimal getTotalPayoutsBetweenDates(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
}
