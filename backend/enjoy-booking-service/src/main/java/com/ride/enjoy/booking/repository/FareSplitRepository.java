package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.FareSplit;
import com.ride.enjoy.booking.enums.FareSplitStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface FareSplitRepository extends JpaRepository<FareSplit, Long> {

    Optional<FareSplit> findByRideId(Long rideId);

    Optional<FareSplit> findByRideIdAndStatus(Long rideId, FareSplitStatus status);

    List<FareSplit> findByCreatedByOrderByCreatedAtDesc(Long userId);

    List<FareSplit> findByStatus(FareSplitStatus status);

    @Query("SELECT fs FROM FareSplit fs WHERE fs.status = 'PENDING' AND fs.expiresAt < :now")
    List<FareSplit> findExpiredSplits(LocalDateTime now);

    @Query("SELECT fs FROM FareSplit fs WHERE fs.status IN ('PENDING', 'PROCESSING') " +
           "AND fs.rideId = :rideId")
    Optional<FareSplit> findActiveSplitByRideId(Long rideId);

    @Query("SELECT fs FROM FareSplit fs JOIN fs.participants p " +
           "WHERE p.userId = :userId AND p.status = 'PENDING' " +
           "ORDER BY fs.createdAt DESC")
    List<FareSplit> findPendingSplitsForUser(Long userId);

    @Query("SELECT fs FROM FareSplit fs JOIN fs.participants p " +
           "WHERE p.phone = :phone AND p.status = 'PENDING' " +
           "ORDER BY fs.createdAt DESC")
    List<FareSplit> findPendingSplitsForPhone(String phone);

    long countByCreatedByAndStatus(Long userId, FareSplitStatus status);
}
