package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.PointsTransaction;
import com.ride.enjoy.user.enums.PointsTransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PointsTransactionRepository extends JpaRepository<PointsTransaction, Long> {

    Page<PointsTransaction> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    List<PointsTransaction> findByUserIdAndTypeOrderByCreatedAtDesc(Long userId, PointsTransactionType type);

    List<PointsTransaction> findByRideId(Long rideId);

    @Query("SELECT SUM(pt.points) FROM PointsTransaction pt WHERE pt.type = :type AND pt.createdAt >= :since")
    Long sumPointsByTypeSince(PointsTransactionType type, LocalDateTime since);

    @Query("SELECT COUNT(pt) FROM PointsTransaction pt WHERE pt.type = :type AND pt.createdAt >= :since")
    long countByTypeSince(PointsTransactionType type, LocalDateTime since);

    @Query("SELECT SUM(pt.points) FROM PointsTransaction pt WHERE pt.userId = :userId AND pt.type = 'EARNED'")
    Long getTotalEarnedByUser(Long userId);

    @Query("SELECT SUM(pt.points) FROM PointsTransaction pt WHERE pt.userId = :userId AND pt.type = 'REDEEMED'")
    Long getTotalRedeemedByUser(Long userId);
}
