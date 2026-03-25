package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.RedeemedReward;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RedeemedRewardRepository extends JpaRepository<RedeemedReward, Long> {

    Page<RedeemedReward> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    List<RedeemedReward> findByUserIdAndUsedAtIsNullAndExpiresAtAfterOrderByExpiresAtAsc(
            Long userId, LocalDateTime now);

    Optional<RedeemedReward> findByCode(String code);

    Optional<RedeemedReward> findByCodeAndUserId(String code, Long userId);

    @Query("SELECT COUNT(rr) FROM RedeemedReward rr WHERE rr.usedAt IS NOT NULL AND rr.createdAt >= :since")
    long countUsedSince(LocalDateTime since);

    @Query("SELECT COUNT(rr) FROM RedeemedReward rr WHERE rr.createdAt >= :since")
    long countRedeemedSince(LocalDateTime since);

    @Query("SELECT rr.rewardId, COUNT(rr) FROM RedeemedReward rr GROUP BY rr.rewardId ORDER BY COUNT(rr) DESC")
    List<Object[]> getRedemptionCountsByReward();

    List<RedeemedReward> findByUserIdAndRewardIdAndUsedAtIsNull(Long userId, Long rewardId);
}
