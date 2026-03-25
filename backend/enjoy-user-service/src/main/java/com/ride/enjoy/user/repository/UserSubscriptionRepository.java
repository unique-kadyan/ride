package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.UserSubscription;
import com.ride.enjoy.user.enums.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserSubscriptionRepository extends JpaRepository<UserSubscription, Long> {

    List<UserSubscription> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<UserSubscription> findByUserIdAndStatus(Long userId, SubscriptionStatus status);

    @Query("SELECT us FROM UserSubscription us WHERE us.user.id = :userId " +
           "AND us.status = 'ACTIVE' AND us.endDate > :now")
    Optional<UserSubscription> findActiveSubscription(@Param("userId") Long userId,
                                                       @Param("now") LocalDateTime now);

    @Query("SELECT us FROM UserSubscription us WHERE us.status = 'ACTIVE' " +
           "AND us.endDate <= :expiryDate AND us.autoRenew = true")
    List<UserSubscription> findSubscriptionsToRenew(@Param("expiryDate") LocalDateTime expiryDate);

    @Query("SELECT us FROM UserSubscription us WHERE us.status = 'ACTIVE' " +
           "AND us.endDate < :now")
    List<UserSubscription> findExpiredSubscriptions(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(us) FROM UserSubscription us WHERE us.status = 'ACTIVE' " +
           "AND us.endDate > :now")
    long countActiveSubscriptions(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(us) FROM UserSubscription us WHERE us.plan.id = :planId " +
           "AND us.status = 'ACTIVE' AND us.endDate > :now")
    long countActiveSubscriptionsByPlan(@Param("planId") Long planId,
                                         @Param("now") LocalDateTime now);

    @Query("SELECT us.plan.name, COUNT(us) FROM UserSubscription us " +
           "WHERE us.status = 'ACTIVE' AND us.endDate > :now " +
           "GROUP BY us.plan.name")
    List<Object[]> countActiveSubscriptionsGroupByPlan(@Param("now") LocalDateTime now);
}
