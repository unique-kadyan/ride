package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.PointsPurchase;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PointsPurchaseRepository extends JpaRepository<PointsPurchase, Long> {
    Optional<PointsPurchase> findByOrderId(String orderId);
}
