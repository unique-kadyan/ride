package com.ride.enjoy.booking.config;

import com.ride.enjoy.booking.entity.RentalPackage;
import com.ride.enjoy.booking.repository.RentalPackageRepository;
import com.ride.enjoy.common.enums.VehicleType;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class RentalPackageInitializer {

    @Bean
    CommandLineRunner initRentalPackages(RentalPackageRepository repository) {
        return args -> {
            // Only initialize if no packages exist
            if (repository.count() > 0) {
                return;
            }

            // Extra rates (same for all packages)
            BigDecimal extraHourRate = new BigDecimal("150");
            BigDecimal extraKmRate = new BigDecimal("15");

            List<RentalPackage> packages = List.of(
                    // 2 Hours / 20 KM Packages
                    createPackage("2 Hours / 20 KM - Mini", 2, 20, new BigDecimal("399"), extraHourRate, extraKmRate, VehicleType.MINI),
                    createPackage("2 Hours / 20 KM - Sedan", 2, 20, new BigDecimal("599"), extraHourRate, extraKmRate, VehicleType.SEDAN),
                    createPackage("2 Hours / 20 KM - SUV", 2, 20, new BigDecimal("899"), extraHourRate, extraKmRate, VehicleType.SUV),

                    // 4 Hours / 40 KM Packages
                    createPackage("4 Hours / 40 KM - Mini", 4, 40, new BigDecimal("699"), extraHourRate, extraKmRate, VehicleType.MINI),
                    createPackage("4 Hours / 40 KM - Sedan", 4, 40, new BigDecimal("999"), extraHourRate, extraKmRate, VehicleType.SEDAN),
                    createPackage("4 Hours / 40 KM - SUV", 4, 40, new BigDecimal("1499"), extraHourRate, extraKmRate, VehicleType.SUV),

                    // 8 Hours / 80 KM Packages
                    createPackage("8 Hours / 80 KM - Mini", 8, 80, new BigDecimal("1299"), extraHourRate, extraKmRate, VehicleType.MINI),
                    createPackage("8 Hours / 80 KM - Sedan", 8, 80, new BigDecimal("1799"), extraHourRate, extraKmRate, VehicleType.SEDAN),
                    createPackage("8 Hours / 80 KM - SUV", 8, 80, new BigDecimal("2699"), extraHourRate, extraKmRate, VehicleType.SUV),

                    // 12 Hours / 120 KM Packages
                    createPackage("12 Hours / 120 KM - Mini", 12, 120, new BigDecimal("1799"), extraHourRate, extraKmRate, VehicleType.MINI),
                    createPackage("12 Hours / 120 KM - Sedan", 12, 120, new BigDecimal("2499"), extraHourRate, extraKmRate, VehicleType.SEDAN),
                    createPackage("12 Hours / 120 KM - SUV", 12, 120, new BigDecimal("3699"), extraHourRate, extraKmRate, VehicleType.SUV)
            );

            repository.saveAll(packages);
            System.out.println("Initialized " + packages.size() + " rental packages");
        };
    }

    private RentalPackage createPackage(String name, int hours, int kms, BigDecimal basePrice,
                                         BigDecimal extraHourRate, BigDecimal extraKmRate, VehicleType vehicleType) {
        RentalPackage pkg = new RentalPackage();
        pkg.setName(name);
        pkg.setHours(hours);
        pkg.setKilometers(kms);
        pkg.setBasePrice(basePrice);
        pkg.setExtraHourRate(extraHourRate);
        pkg.setExtraKmRate(extraKmRate);
        pkg.setVehicleType(vehicleType);
        pkg.setActive(true);
        return pkg;
    }
}
