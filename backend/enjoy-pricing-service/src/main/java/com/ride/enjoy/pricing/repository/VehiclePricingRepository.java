package com.ride.enjoy.pricing.repository;

import com.ride.enjoy.common.enums.VehicleType;
import com.ride.enjoy.pricing.entity.VehiclePricing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VehiclePricingRepository extends JpaRepository<VehiclePricing, Long> {

    Optional<VehiclePricing> findByVehicleTypeAndIsActiveTrue(VehicleType vehicleType);

    List<VehiclePricing> findByIsActiveTrue();
}
