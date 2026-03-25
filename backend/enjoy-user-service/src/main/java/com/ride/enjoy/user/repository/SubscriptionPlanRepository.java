package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.SubscriptionPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubscriptionPlanRepository extends JpaRepository<SubscriptionPlan, Long> {

    List<SubscriptionPlan> findByIsActiveTrueOrderByPriceAsc();

    Optional<SubscriptionPlan> findByName(String name);

    boolean existsByName(String name);
}
