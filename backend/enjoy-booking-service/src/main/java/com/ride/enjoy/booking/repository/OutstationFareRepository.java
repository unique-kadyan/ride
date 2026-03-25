package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.OutstationFare;
import com.ride.enjoy.common.enums.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OutstationFareRepository extends JpaRepository<OutstationFare, Long> {

    Optional<OutstationFare> findByVehicleTypeAndActiveTrue(VehicleType vehicleType);

    List<OutstationFare> findByActiveTrue();

    boolean existsByVehicleType(VehicleType vehicleType);
}
