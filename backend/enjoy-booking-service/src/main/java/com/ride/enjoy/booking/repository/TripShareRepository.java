package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.TripShare;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TripShareRepository extends JpaRepository<TripShare, Long> {

    Optional<TripShare> findByShareToken(String shareToken);

    List<TripShare> findByRideIdAndActiveTrue(Long rideId);

    List<TripShare> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<TripShare> findByRideId(Long rideId);

    List<TripShare> findByExpiresAtBeforeAndActiveTrue(LocalDateTime dateTime);

    boolean existsByRideIdAndContactPhone(Long rideId, String contactPhone);
}
