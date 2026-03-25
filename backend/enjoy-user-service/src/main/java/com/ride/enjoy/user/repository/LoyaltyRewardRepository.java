package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.LoyaltyReward;
import com.ride.enjoy.user.enums.LoyaltyTier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoyaltyRewardRepository extends JpaRepository<LoyaltyReward, Long> {

    List<LoyaltyReward> findByIsActiveTrueOrderByPointsCostAsc();

    @Query("SELECT lr FROM LoyaltyReward lr WHERE lr.isActive = true AND " +
           "(lr.minimumTier IS NULL OR lr.minimumTier <= :tier) ORDER BY lr.pointsCost ASC")
    List<LoyaltyReward> findAvailableForTier(LoyaltyTier tier);

    @Query("SELECT lr FROM LoyaltyReward lr WHERE lr.isActive = true AND lr.pointsCost <= :points " +
           "AND (lr.minimumTier IS NULL OR lr.minimumTier <= :tier) ORDER BY lr.pointsCost DESC")
    List<LoyaltyReward> findRedeemableRewards(int points, LoyaltyTier tier);

    List<LoyaltyReward> findByIsActiveTrue();
}
