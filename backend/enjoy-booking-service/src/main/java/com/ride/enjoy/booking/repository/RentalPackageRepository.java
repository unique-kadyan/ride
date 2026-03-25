package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.RentalPackage;
import com.ride.enjoy.common.enums.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentalPackageRepository extends JpaRepository<RentalPackage, Long> {

    List<RentalPackage> findByActiveTrue();

    List<RentalPackage> findByActiveTrueAndVehicleType(VehicleType vehicleType);

    List<RentalPackage> findByActiveTrueOrderByHoursAscVehicleTypeAsc();

    List<RentalPackage> findByHoursAndKilometersAndActiveTrue(Integer hours, Integer kilometers);
}
