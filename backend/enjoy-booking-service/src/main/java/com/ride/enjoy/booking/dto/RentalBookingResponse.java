package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.entity.RentalBooking.RentalStatus;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record RentalBookingResponse(
    Long id,
    Long userId,
    Long driverId,
    Long packageId,
    String packageName,
    VehicleType vehicleType,
    RentalStatus status,
    Double pickupLatitude,
    Double pickupLongitude,
    String pickupAddress,
    LocalDateTime scheduledStartTime,
    LocalDateTime actualStartTime,
    LocalDateTime scheduledEndTime,
    LocalDateTime actualEndTime,
    Integer includedHours,
    Integer includedKms,
    Integer totalIncludedHours,
    Integer totalIncludedKms,
    Integer actualHours,
    BigDecimal actualKms,
    BigDecimal basePrice,
    BigDecimal extraCharges,
    BigDecimal totalFare,
    PaymentMethod paymentMethod,
    String promoCode,
    BigDecimal discount,
    LocalDateTime createdAt,
    LocalDateTime driverAssignedAt,
    LocalDateTime driverArrivedAt,
    List<RentalExtensionResponse> extensions
) {}
