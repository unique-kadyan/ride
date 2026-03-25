package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.DriverReferralReward;
import com.ride.enjoy.driver.enums.DriverRewardStatus;
import com.ride.enjoy.driver.enums.DriverRewardType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverReferralRewardRepository extends JpaRepository<DriverReferralReward, Long> {

    List<DriverReferralReward> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    List<DriverReferralReward> findByDriverIdAndStatus(Long driverId, DriverRewardStatus status);

    List<DriverReferralReward> findByReferralId(Long referralId);

    Optional<DriverReferralReward> findByDriverIdAndReferralIdAndType(Long driverId, Long referralId, DriverRewardType type);

    @Query("SELECT COALESCE(SUM(r.amount), 0) FROM DriverReferralReward r WHERE r.driverId = :driverId AND r.status = 'CREDITED'")
    BigDecimal getTotalEarnings(@Param("driverId") Long driverId);

    @Query("SELECT COALESCE(SUM(r.amount), 0) FROM DriverReferralReward r WHERE r.driverId = :driverId AND r.status = 'PENDING'")
    BigDecimal getPendingEarnings(@Param("driverId") Long driverId);
}
