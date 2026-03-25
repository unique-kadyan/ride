package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.RentalExtension;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentalExtensionRepository extends JpaRepository<RentalExtension, Long> {

    List<RentalExtension> findByRentalBookingId(Long rentalBookingId);

    List<RentalExtension> findByRentalBookingIdAndApprovedTrue(Long rentalBookingId);
}
