package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.enums.OutstationBookingStatus;
import com.ride.enjoy.booking.enums.TripType;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record OutstationBookingResponse(
    Long id,
    Long userId,
    Long routeId,
    String fromCity,
    String toCity,
    String pickupAddress,
    String dropAddress,
    TripType tripType,
    VehicleType vehicleType,
    LocalDate departureDate,
    LocalDate returnDate,
    Integer passengers,
    OutstationBookingStatus status,
    Long driverId,
    String driverName,
    String driverPhone,
    String vehicleNumber,
    String vehicleModel,
    BigDecimal distance,
    BigDecimal estimatedFare,
    BigDecimal actualFare,
    OutstationFareBreakdown fareBreakdown,
    PaymentMethod paymentMethod,
    String specialInstructions,
    LocalDateTime createdAt,
    LocalDateTime confirmedAt,
    LocalDateTime driverAssignedAt,
    LocalDateTime startedAt,
    LocalDateTime completedAt,
    LocalDateTime cancelledAt,
    String cancellationReason
) {}
