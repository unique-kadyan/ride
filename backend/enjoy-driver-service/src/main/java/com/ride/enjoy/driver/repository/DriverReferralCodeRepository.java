package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.DriverReferralCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverReferralCodeRepository extends JpaRepository<DriverReferralCode, Long> {

    Optional<DriverReferralCode> findByDriverId(Long driverId);

    Optional<DriverReferralCode> findByCode(String code);

    Optional<DriverReferralCode> findByCodeAndIsActiveTrue(String code);

    boolean existsByCode(String code);

    boolean existsByDriverId(Long driverId);

    @Query("SELECT r FROM DriverReferralCode r ORDER BY r.usageCount DESC")
    List<DriverReferralCode> findTopReferrers();

    @Query("SELECT r FROM DriverReferralCode r ORDER BY r.totalEarnings DESC")
    List<DriverReferralCode> findTopEarners();
}
