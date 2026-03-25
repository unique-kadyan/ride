package com.ride.enjoy.booking.service;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.RentalBooking;
import com.ride.enjoy.booking.entity.RentalBooking.RentalStatus;
import com.ride.enjoy.booking.entity.RentalExtension;
import com.ride.enjoy.booking.entity.RentalPackage;
import com.ride.enjoy.booking.exception.InvalidRentalStateException;
import com.ride.enjoy.booking.exception.RentalNotFoundException;
import com.ride.enjoy.booking.repository.RentalBookingRepository;
import com.ride.enjoy.booking.repository.RentalExtensionRepository;
import com.ride.enjoy.booking.repository.RentalPackageRepository;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RentalService {

    private final RentalPackageRepository packageRepository;
    private final RentalBookingRepository bookingRepository;
    private final RentalExtensionRepository extensionRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public RentalService(
            RentalPackageRepository packageRepository,
            RentalBookingRepository bookingRepository,
            RentalExtensionRepository extensionRepository,
            KafkaTemplate<String, Object> kafkaTemplate) {
        this.packageRepository = packageRepository;
        this.bookingRepository = bookingRepository;
        this.extensionRepository = extensionRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    // Package Management
    public List<RentalPackageResponse> getAvailablePackages() {
        return packageRepository.findByActiveTrueOrderByHoursAscVehicleTypeAsc()
                .stream()
                .map(this::mapToPackageResponse)
                .toList();
    }

    public List<RentalPackageResponse> getPackagesByVehicleType(VehicleType vehicleType) {
        return packageRepository.findByActiveTrueAndVehicleType(vehicleType)
                .stream()
                .map(this::mapToPackageResponse)
                .toList();
    }

    public RentalPackageResponse getPackage(Long packageId) {
        RentalPackage pkg = packageRepository.findById(packageId)
                .orElseThrow(() -> new RentalNotFoundException("Package not found: " + packageId));
        return mapToPackageResponse(pkg);
    }

    // Rental Booking
    @Transactional
    public RentalBookingResponse createRentalBooking(RentalBookingRequest request) {
        // Check if user has an active rental
        List<RentalStatus> activeStatuses = List.of(
                RentalStatus.REQUESTED, RentalStatus.SEARCHING_DRIVER,
                RentalStatus.DRIVER_ASSIGNED, RentalStatus.DRIVER_ARRIVED, RentalStatus.IN_PROGRESS
        );

        bookingRepository.findByUserIdAndStatusIn(request.userId(), activeStatuses)
                .ifPresent(r -> {
                    throw new InvalidRentalStateException("User already has an active rental booking");
                });

        RentalPackage pkg = packageRepository.findById(request.packageId())
                .orElseThrow(() -> new RentalNotFoundException("Package not found: " + request.packageId()));

        if (pkg.getVehicleType() != request.vehicleType()) {
            throw new InvalidRentalStateException("Package vehicle type does not match requested vehicle type");
        }

        RentalBooking booking = new RentalBooking();
        booking.setUserId(request.userId());
        booking.setPackageId(request.packageId());
        booking.setVehicleType(request.vehicleType());
        booking.setPickupLatitude(request.pickupLatitude());
        booking.setPickupLongitude(request.pickupLongitude());
        booking.setPickupAddress(request.pickupAddress());
        booking.setScheduledStartTime(request.scheduledStartTime());
        booking.setScheduledEndTime(request.scheduledStartTime().plusHours(pkg.getHours()));
        booking.setIncludedHours(pkg.getHours());
        booking.setIncludedKms(pkg.getKilometers());
        booking.setBasePrice(pkg.getBasePrice());
        booking.setTotalFare(pkg.getBasePrice());
        booking.setPaymentMethod(request.paymentMethod() != null ? request.paymentMethod() : PaymentMethod.CASH);
        booking.setPromoCode(request.promoCode());
        booking.setStatus(RentalStatus.REQUESTED);

        RentalBooking savedBooking = bookingRepository.save(booking);

        // Publish event for matching service
        kafkaTemplate.send("rental-requests", savedBooking.getId().toString(),
                new RentalRequestedEvent(
                        savedBooking.getId().toString(),
                        savedBooking.getUserId().toString(),
                        new double[]{savedBooking.getPickupLatitude(), savedBooking.getPickupLongitude()},
                        savedBooking.getVehicleType().name(),
                        savedBooking.getScheduledStartTime(),
                        savedBooking.getIncludedHours()
                ));

        return mapToBookingResponse(savedBooking, pkg.getName());
    }

    public RentalBookingResponse getRentalBooking(Long bookingId) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        RentalPackage pkg = packageRepository.findById(booking.getPackageId())
                .orElse(null);
        String packageName = pkg != null ? pkg.getName() : "Unknown Package";

        return mapToBookingResponse(booking, packageName);
    }

    public List<RentalBookingResponse> getUserRentals(Long userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(booking -> {
                    RentalPackage pkg = packageRepository.findById(booking.getPackageId()).orElse(null);
                    return mapToBookingResponse(booking, pkg != null ? pkg.getName() : "Unknown Package");
                })
                .toList();
    }

    public List<RentalBookingResponse> getDriverRentals(Long driverId) {
        return bookingRepository.findByDriverIdOrderByCreatedAtDesc(driverId)
                .stream()
                .map(booking -> {
                    RentalPackage pkg = packageRepository.findById(booking.getPackageId()).orElse(null);
                    return mapToBookingResponse(booking, pkg != null ? pkg.getName() : "Unknown Package");
                })
                .toList();
    }

    @Transactional
    public RentalBookingResponse assignDriver(Long bookingId, Long driverId) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        if (booking.getStatus() != RentalStatus.REQUESTED && booking.getStatus() != RentalStatus.SEARCHING_DRIVER) {
            throw new InvalidRentalStateException("Cannot assign driver to rental in status: " + booking.getStatus());
        }

        booking.setDriverId(driverId);
        booking.setStatus(RentalStatus.DRIVER_ASSIGNED);
        booking.setDriverAssignedAt(LocalDateTime.now());

        RentalBooking savedBooking = bookingRepository.save(booking);

        RentalPackage pkg = packageRepository.findById(booking.getPackageId()).orElse(null);
        kafkaTemplate.send("rental-events", "rental.driver.assigned", mapToBookingResponse(savedBooking, pkg != null ? pkg.getName() : ""));

        return mapToBookingResponse(savedBooking, pkg != null ? pkg.getName() : "Unknown Package");
    }

    @Transactional
    public RentalBookingResponse updateStatus(Long bookingId, RentalStatus newStatus) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        validateStatusTransition(booking.getStatus(), newStatus);

        booking.setStatus(newStatus);

        switch (newStatus) {
            case DRIVER_ARRIVED -> booking.setDriverArrivedAt(LocalDateTime.now());
            case IN_PROGRESS -> booking.setActualStartTime(LocalDateTime.now());
            case CANCELLED_BY_USER, CANCELLED_BY_DRIVER -> booking.setCancelledAt(LocalDateTime.now());
            default -> {}
        }

        RentalBooking savedBooking = bookingRepository.save(booking);

        RentalPackage pkg = packageRepository.findById(booking.getPackageId()).orElse(null);
        kafkaTemplate.send("rental-events", "rental.status.updated", mapToBookingResponse(savedBooking, pkg != null ? pkg.getName() : ""));

        return mapToBookingResponse(savedBooking, pkg != null ? pkg.getName() : "Unknown Package");
    }

    // Extend Rental
    @Transactional
    public RentalBookingResponse extendRental(Long bookingId, RentalExtensionRequest request) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        if (booking.getStatus() != RentalStatus.IN_PROGRESS) {
            throw new InvalidRentalStateException("Can only extend an in-progress rental");
        }

        RentalPackage pkg = packageRepository.findById(booking.getPackageId())
                .orElseThrow(() -> new RentalNotFoundException("Package not found"));

        BigDecimal extensionAmount = BigDecimal.ZERO;

        if (request.additionalHours() != null && request.additionalHours() > 0) {
            extensionAmount = extensionAmount.add(
                    pkg.getExtraHourRate().multiply(BigDecimal.valueOf(request.additionalHours()))
            );
        }

        if (request.additionalKms() != null && request.additionalKms() > 0) {
            extensionAmount = extensionAmount.add(
                    pkg.getExtraKmRate().multiply(BigDecimal.valueOf(request.additionalKms()))
            );
        }

        RentalExtension extension = new RentalExtension();
        extension.setAdditionalHours(request.additionalHours());
        extension.setAdditionalKms(request.additionalKms());
        extension.setAmount(extensionAmount);
        extension.setNotes(request.notes());
        extension.setApproved(true);
        extension.setApprovedAt(LocalDateTime.now());

        booking.addExtension(extension);

        // Update scheduled end time if hours extended
        if (request.additionalHours() != null && request.additionalHours() > 0) {
            booking.setScheduledEndTime(booking.getScheduledEndTime().plusHours(request.additionalHours()));
        }

        RentalBooking savedBooking = bookingRepository.save(booking);

        kafkaTemplate.send("rental-events", "rental.extended",
                new RentalExtendedEvent(bookingId.toString(), request.additionalHours(), request.additionalKms(), extensionAmount));

        return mapToBookingResponse(savedBooking, pkg.getName());
    }

    // End Rental
    @Transactional
    public RentalBookingResponse endRental(Long bookingId, EndRentalRequest request) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        if (booking.getStatus() != RentalStatus.IN_PROGRESS) {
            throw new InvalidRentalStateException("Can only end an in-progress rental");
        }

        RentalPackage pkg = packageRepository.findById(booking.getPackageId())
                .orElseThrow(() -> new RentalNotFoundException("Package not found"));

        booking.setActualHours(request.actualHours());
        booking.setActualKms(request.actualKms());
        booking.setActualEndTime(LocalDateTime.now());
        booking.setStatus(RentalStatus.COMPLETED);

        // Calculate fare with extras
        RentalFareBreakdown fareBreakdown = calculateRentalFare(booking, pkg);
        booking.setExtraCharges(fareBreakdown.totalExtraCharges());
        booking.setTotalFare(fareBreakdown.totalFare());

        RentalBooking savedBooking = bookingRepository.save(booking);

        kafkaTemplate.send("rental-events", "rental.completed", mapToBookingResponse(savedBooking, pkg.getName()));

        return mapToBookingResponse(savedBooking, pkg.getName());
    }

    // Calculate Fare
    public RentalFareBreakdown calculateRentalFare(Long bookingId) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        RentalPackage pkg = packageRepository.findById(booking.getPackageId())
                .orElseThrow(() -> new RentalNotFoundException("Package not found"));

        return calculateRentalFare(booking, pkg);
    }

    private RentalFareBreakdown calculateRentalFare(RentalBooking booking, RentalPackage pkg) {
        int totalIncludedHours = booking.getTotalIncludedHours();
        int totalIncludedKms = booking.getTotalIncludedKms();

        int actualHours = booking.getActualHours() != null ? booking.getActualHours() : 0;
        BigDecimal actualKms = booking.getActualKms() != null ? booking.getActualKms() : BigDecimal.ZERO;

        int extraHours = Math.max(0, actualHours - totalIncludedHours);
        BigDecimal extraKms = actualKms.subtract(BigDecimal.valueOf(totalIncludedKms)).max(BigDecimal.ZERO);

        BigDecimal extraHourCharges = pkg.getExtraHourRate().multiply(BigDecimal.valueOf(extraHours));
        BigDecimal extraKmCharges = pkg.getExtraKmRate().multiply(extraKms);
        BigDecimal totalExtraCharges = extraHourCharges.add(extraKmCharges);

        // Add extension amounts
        for (RentalExtension ext : booking.getExtensions()) {
            if (ext.isApproved()) {
                totalExtraCharges = totalExtraCharges.add(ext.getAmount());
            }
        }

        BigDecimal discount = booking.getDiscount() != null ? booking.getDiscount() : BigDecimal.ZERO;
        BigDecimal totalFare = booking.getBasePrice().add(totalExtraCharges).subtract(discount);

        return new RentalFareBreakdown(
                booking.getBasePrice(),
                totalIncludedHours,
                totalIncludedKms,
                actualHours,
                actualKms,
                extraHours,
                extraKms,
                pkg.getExtraHourRate(),
                pkg.getExtraKmRate(),
                extraHourCharges,
                extraKmCharges,
                totalExtraCharges,
                discount,
                totalFare.setScale(2, RoundingMode.HALF_UP)
        );
    }

    @Transactional
    public RentalBookingResponse cancelRental(Long bookingId, String reason, boolean byUser) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        List<RentalStatus> cancellableStatuses = List.of(
                RentalStatus.REQUESTED, RentalStatus.SEARCHING_DRIVER,
                RentalStatus.DRIVER_ASSIGNED, RentalStatus.DRIVER_ARRIVED
        );

        if (!cancellableStatuses.contains(booking.getStatus())) {
            throw new InvalidRentalStateException("Cannot cancel rental in status: " + booking.getStatus());
        }

        booking.setStatus(byUser ? RentalStatus.CANCELLED_BY_USER : RentalStatus.CANCELLED_BY_DRIVER);
        booking.setCancellationReason(reason);
        booking.setCancelledAt(LocalDateTime.now());

        RentalBooking savedBooking = bookingRepository.save(booking);

        RentalPackage pkg = packageRepository.findById(booking.getPackageId()).orElse(null);
        kafkaTemplate.send("rental-events", "rental.cancelled", mapToBookingResponse(savedBooking, pkg != null ? pkg.getName() : ""));

        return mapToBookingResponse(savedBooking, pkg != null ? pkg.getName() : "Unknown Package");
    }

    // Rating
    @Transactional
    public void rateDriver(Long bookingId, RatingRequest request) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        if (booking.getStatus() != RentalStatus.COMPLETED) {
            throw new InvalidRentalStateException("Can only rate completed rentals");
        }

        booking.setDriverRating(request.rating());
        booking.setDriverFeedback(request.feedback());
        bookingRepository.save(booking);

        kafkaTemplate.send("rating-events", "driver.rated",
                new RideService.RatingEvent(booking.getDriverId(), request.rating(), request.feedback()));
    }

    @Transactional
    public void rateUser(Long bookingId, RatingRequest request) {
        RentalBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RentalNotFoundException("Rental booking not found: " + bookingId));

        if (booking.getStatus() != RentalStatus.COMPLETED) {
            throw new InvalidRentalStateException("Can only rate completed rentals");
        }

        booking.setUserRating(request.rating());
        booking.setUserFeedback(request.feedback());
        bookingRepository.save(booking);

        kafkaTemplate.send("rating-events", "user.rated",
                new RideService.RatingEvent(booking.getUserId(), request.rating(), request.feedback()));
    }

    // Admin/Statistics methods
    public List<RentalBookingResponse> getActiveRentals() {
        List<RentalStatus> activeStatuses = List.of(
                RentalStatus.REQUESTED, RentalStatus.SEARCHING_DRIVER,
                RentalStatus.DRIVER_ASSIGNED, RentalStatus.DRIVER_ARRIVED, RentalStatus.IN_PROGRESS
        );
        return bookingRepository.findActiveRentals(activeStatuses)
                .stream()
                .map(booking -> {
                    RentalPackage pkg = packageRepository.findById(booking.getPackageId()).orElse(null);
                    return mapToBookingResponse(booking, pkg != null ? pkg.getName() : "Unknown Package");
                })
                .toList();
    }

    public RentalStatistics getRentalStatistics(LocalDateTime start, LocalDateTime end) {
        long activeRentals = bookingRepository.countByStatus(RentalStatus.IN_PROGRESS);
        long completedRentals = bookingRepository.countCompletedBetween(start, end);
        BigDecimal revenue = bookingRepository.calculateRevenueBetween(start, end);

        return new RentalStatistics(activeRentals, completedRentals, revenue != null ? revenue : BigDecimal.ZERO);
    }

    // Validation
    private void validateStatusTransition(RentalStatus current, RentalStatus next) {
        boolean valid = switch (current) {
            case REQUESTED -> next == RentalStatus.SEARCHING_DRIVER || next == RentalStatus.DRIVER_ASSIGNED ||
                              next == RentalStatus.CANCELLED_BY_USER || next == RentalStatus.NO_DRIVER_FOUND;
            case SEARCHING_DRIVER -> next == RentalStatus.DRIVER_ASSIGNED || next == RentalStatus.CANCELLED_BY_USER ||
                                     next == RentalStatus.NO_DRIVER_FOUND;
            case DRIVER_ASSIGNED -> next == RentalStatus.DRIVER_ARRIVED || next == RentalStatus.CANCELLED_BY_USER ||
                                    next == RentalStatus.CANCELLED_BY_DRIVER;
            case DRIVER_ARRIVED -> next == RentalStatus.IN_PROGRESS || next == RentalStatus.CANCELLED_BY_USER ||
                                   next == RentalStatus.CANCELLED_BY_DRIVER;
            case IN_PROGRESS -> next == RentalStatus.COMPLETED;
            default -> false;
        };

        if (!valid) {
            throw new InvalidRentalStateException("Invalid status transition from " + current + " to " + next);
        }
    }

    // Mapping methods
    private RentalPackageResponse mapToPackageResponse(RentalPackage pkg) {
        return new RentalPackageResponse(
                pkg.getId(),
                pkg.getName(),
                pkg.getHours(),
                pkg.getKilometers(),
                pkg.getBasePrice(),
                pkg.getExtraHourRate(),
                pkg.getExtraKmRate(),
                pkg.getVehicleType(),
                pkg.isActive()
        );
    }

    private RentalBookingResponse mapToBookingResponse(RentalBooking booking, String packageName) {
        List<RentalExtensionResponse> extensionResponses = booking.getExtensions().stream()
                .map(ext -> new RentalExtensionResponse(
                        ext.getId(),
                        ext.getAdditionalHours(),
                        ext.getAdditionalKms(),
                        ext.getAmount(),
                        ext.getRequestedAt(),
                        ext.getApprovedAt(),
                        ext.isApproved(),
                        ext.getNotes()
                ))
                .toList();

        return new RentalBookingResponse(
                booking.getId(),
                booking.getUserId(),
                booking.getDriverId(),
                booking.getPackageId(),
                packageName,
                booking.getVehicleType(),
                booking.getStatus(),
                booking.getPickupLatitude(),
                booking.getPickupLongitude(),
                booking.getPickupAddress(),
                booking.getScheduledStartTime(),
                booking.getActualStartTime(),
                booking.getScheduledEndTime(),
                booking.getActualEndTime(),
                booking.getIncludedHours(),
                booking.getIncludedKms(),
                booking.getTotalIncludedHours(),
                booking.getTotalIncludedKms(),
                booking.getActualHours(),
                booking.getActualKms(),
                booking.getBasePrice(),
                booking.getExtraCharges(),
                booking.getTotalFare(),
                booking.getPaymentMethod(),
                booking.getPromoCode(),
                booking.getDiscount(),
                booking.getCreatedAt(),
                booking.getDriverAssignedAt(),
                booking.getDriverArrivedAt(),
                extensionResponses
        );
    }

    // Event records
    public record RentalRequestedEvent(
            String rentalId,
            String userId,
            double[] pickupLocation,
            String vehicleType,
            LocalDateTime scheduledStartTime,
            int durationHours
    ) {}

    public record RentalExtendedEvent(
            String rentalId,
            Integer additionalHours,
            Integer additionalKms,
            BigDecimal amount
    ) {}

    public record RentalStatistics(
            long activeRentals,
            long completedRentals,
            BigDecimal totalRevenue
    ) {}
}
