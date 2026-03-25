package com.ride.enjoy.driver.service;

import com.ride.enjoy.common.enums.AvailabilityStatus;
import com.ride.enjoy.common.enums.KycStatus;
import com.ride.enjoy.driver.dto.*;
import com.ride.enjoy.driver.entity.Driver;
import com.ride.enjoy.driver.entity.Vehicle;
import com.ride.enjoy.driver.exception.DriverNotFoundException;
import com.ride.enjoy.driver.repository.DriverRepository;
import com.ride.enjoy.driver.repository.VehicleRepository;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DriverService {

    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public DriverService(DriverRepository driverRepository,
                         VehicleRepository vehicleRepository,
                         KafkaTemplate<String, Object> kafkaTemplate) {
        this.driverRepository = driverRepository;
        this.vehicleRepository = vehicleRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    public DriverProfileResponse getProfile(Long driverId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));
        return mapToResponse(driver);
    }

    public DriverProfileResponse getProfileByPhone(String phone) {
        Driver driver = driverRepository.findByPhone(phone)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found with phone: " + phone));
        return mapToResponse(driver);
    }

    @Transactional
    public DriverProfileResponse createOrUpdateProfile(String phone, DriverProfileRequest request) {
        Driver driver = driverRepository.findByPhone(phone)
                .orElseGet(() -> {
                    Driver newDriver = new Driver();
                    newDriver.setPhone(phone);
                    return newDriver;
                });

        if (request.name() != null) driver.setName(request.name());
        if (request.email() != null) driver.setEmail(request.email());
        if (request.profileImageUrl() != null) driver.setProfileImageUrl(request.profileImageUrl());
        if (request.licenseNumber() != null) driver.setLicenseNumber(request.licenseNumber());
        if (request.licenseExpiry() != null) driver.setLicenseExpiry(request.licenseExpiry());

        Driver savedDriver = driverRepository.save(driver);
        kafkaTemplate.send("driver-events", "driver.updated", mapToResponse(savedDriver));

        return mapToResponse(savedDriver);
    }

    @Transactional
    public DriverProfileResponse updateKycStatus(Long driverId, KycStatus kycStatus) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        driver.setKycStatus(kycStatus);
        Driver savedDriver = driverRepository.save(driver);

        kafkaTemplate.send("driver-events", "driver.kyc.updated", mapToResponse(savedDriver));
        return mapToResponse(savedDriver);
    }

    @Transactional
    public DriverProfileResponse updateAvailability(Long driverId, AvailabilityStatus status) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        driver.setAvailabilityStatus(status);
        Driver savedDriver = driverRepository.save(driver);

        kafkaTemplate.send("driver-events", "driver.availability.updated", mapToResponse(savedDriver));
        return mapToResponse(savedDriver);
    }

    @Transactional
    public void updateLocation(Long driverId, LocationUpdateRequest request) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        driver.setCurrentLatitude(request.latitude());
        driver.setCurrentLongitude(request.longitude());
        driver.setLastLocationUpdate(LocalDateTime.now());

        driverRepository.save(driver);

        kafkaTemplate.send("driver-location", driverId.toString(),
                new DriverLocationEvent(driverId, request.latitude(), request.longitude(), LocalDateTime.now()));
    }

    public List<DriverProfileResponse> findNearbyDrivers(Double lat, Double lng, Double radiusKm) {
        return driverRepository.findNearbyAvailableDrivers(lat, lng, radiusKm)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public void updateRating(Long driverId, Double newRating) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        Double currentRating = driver.getRating();
        Integer totalRides = driver.getTotalRides();

        Double updatedRating = ((currentRating * totalRides) + newRating) / (totalRides + 1);
        driver.setRating(Math.round(updatedRating * 10.0) / 10.0);
        driver.setTotalRides(totalRides + 1);

        driverRepository.save(driver);
    }

    // Vehicle Management
    public List<VehicleResponse> getVehicles(Long driverId) {
        return vehicleRepository.findByDriverIdAndIsActiveTrue(driverId)
                .stream()
                .map(this::mapToVehicleResponse)
                .toList();
    }

    @Transactional
    public VehicleResponse addVehicle(Long driverId, VehicleRequest request) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        Vehicle vehicle = new Vehicle();
        vehicle.setDriver(driver);
        vehicle.setVehicleType(request.vehicleType());
        vehicle.setRegistrationNumber(request.registrationNumber());
        vehicle.setMake(request.make());
        vehicle.setModel(request.model());
        vehicle.setYear(request.year());
        vehicle.setColor(request.color());
        vehicle.setInsuranceNumber(request.insuranceNumber());
        vehicle.setInsuranceExpiry(request.insuranceExpiry());
        vehicle.setRcDocumentUrl(request.rcDocumentUrl());
        vehicle.setInsuranceDocumentUrl(request.insuranceDocumentUrl());

        Vehicle saved = vehicleRepository.save(vehicle);
        return mapToVehicleResponse(saved);
    }

    private DriverProfileResponse mapToResponse(Driver driver) {
        return new DriverProfileResponse(
                driver.getId(),
                driver.getPhone(),
                driver.getEmail(),
                driver.getName(),
                driver.getProfileImageUrl(),
                driver.getKycStatus(),
                driver.getSubscriptionType(),
                driver.getAvailabilityStatus(),
                driver.getCurrentLatitude(),
                driver.getCurrentLongitude(),
                driver.getRating(),
                driver.getTotalRides(),
                driver.getTotalEarnings(),
                driver.getWalletBalance(),
                driver.getLicenseNumber(),
                driver.getLicenseExpiry(),
                driver.getCreatedAt()
        );
    }

    private VehicleResponse mapToVehicleResponse(Vehicle vehicle) {
        return new VehicleResponse(
                vehicle.getId(),
                vehicle.getVehicleType(),
                vehicle.getRegistrationNumber(),
                vehicle.getMake(),
                vehicle.getModel(),
                vehicle.getYear(),
                vehicle.getColor(),
                vehicle.getInsuranceNumber(),
                vehicle.getInsuranceExpiry(),
                vehicle.isActive(),
                vehicle.isVerified(),
                vehicle.getCreatedAt()
        );
    }

    public record DriverLocationEvent(Long driverId, Double latitude, Double longitude, LocalDateTime timestamp) {}
}
