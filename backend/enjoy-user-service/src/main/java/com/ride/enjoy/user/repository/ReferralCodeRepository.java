package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.ReferralCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReferralCodeRepository extends JpaRepository<ReferralCode, Long> {

    Optional<ReferralCode> findByUserId(Long userId);

    Optional<ReferralCode> findByCode(String code);

    Optional<ReferralCode> findByCodeAndIsActiveTrue(String code);

    boolean existsByCode(String code);

    boolean existsByUserId(Long userId);

    @Query("SELECT r FROM ReferralCode r ORDER BY r.usageCount DESC")
    List<ReferralCode> findTopReferrers();

    @Query("SELECT r FROM ReferralCode r ORDER BY r.totalEarnings DESC")
    List<ReferralCode> findTopEarners();
}
