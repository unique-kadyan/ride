package com.ride.enjoy.driver.repository;

import com.ride.enjoy.common.enums.AvailabilityStatus;
import com.ride.enjoy.driver.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {

    Optional<Driver> findByPhone(String phone);

    boolean existsByPhone(String phone);

    List<Driver> findByAvailabilityStatus(AvailabilityStatus status);

    @Query("SELECT d FROM Driver d WHERE d.availabilityStatus = 'AVAILABLE' " +
           "AND d.kycStatus = 'APPROVED' " +
           "AND (6371 * acos(cos(radians(:lat)) * cos(radians(d.currentLatitude)) " +
           "* cos(radians(d.currentLongitude) - radians(:lng)) + sin(radians(:lat)) " +
           "* sin(radians(d.currentLatitude)))) < :radiusKm " +
           "ORDER BY (6371 * acos(cos(radians(:lat)) * cos(radians(d.currentLatitude)) " +
           "* cos(radians(d.currentLongitude) - radians(:lng)) + sin(radians(:lat)) " +
           "* sin(radians(d.currentLatitude))))")
    List<Driver> findNearbyAvailableDrivers(
            @Param("lat") Double latitude,
            @Param("lng") Double longitude,
            @Param("radiusKm") Double radiusKm);
}
