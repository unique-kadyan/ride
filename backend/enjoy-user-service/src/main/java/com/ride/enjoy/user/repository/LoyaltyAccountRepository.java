package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.LoyaltyAccount;
import com.ride.enjoy.user.enums.LoyaltyTier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LoyaltyAccountRepository extends JpaRepository<LoyaltyAccount, Long> {

    Optional<LoyaltyAccount> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    @Query("SELECT COUNT(la) FROM LoyaltyAccount la WHERE la.tier = :tier")
    long countByTier(LoyaltyTier tier);

    @Query("SELECT SUM(la.points) FROM LoyaltyAccount la")
    Long getTotalPointsInCirculation();

    @Query("SELECT SUM(la.lifetimePoints) FROM LoyaltyAccount la")
    Long getTotalLifetimePointsEarned();
}
