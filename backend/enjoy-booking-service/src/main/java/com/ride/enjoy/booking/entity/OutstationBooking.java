package com.ride.enjoy.booking.entity;

import com.ride.enjoy.booking.enums.OutstationBookingStatus;
import com.ride.enjoy.booking.enums.TripType;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "outstation_bookings")
public class OutstationBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "route_id")
    private OutstationRoute route;

    // For custom routes (not from predefined routes)
    private String fromCity;
    private String toCity;
    private Double fromLatitude;
    private Double fromLongitude;
    private Double toLatitude;
    private Double toLongitude;
    private String pickupAddress;
    private String dropAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TripType tripType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleType vehicleType;

    @Column(nullable = false)
    private LocalDate departureDate;

    private LocalDate returnDate; // For round trips

    @Column(nullable = false)
    private Integer passengers = 1;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OutstationBookingStatus status = OutstationBookingStatus.PENDING;

    private Long driverId;

    private String driverName;

    private String driverPhone;

    private String vehicleNumber;

    private String vehicleModel;

    @Column(nullable = false)
    private BigDecimal distance; // in kilometers

    @Column(nullable = false)
    private BigDecimal estimatedFare;

    private BigDecimal actualFare;

    @Column(nullable = false)
    private BigDecimal perKmRate;

    @Column(nullable = false)
    private BigDecimal driverAllowance;

    private BigDecimal nightCharge = BigDecimal.ZERO;

    private BigDecimal stateTax = BigDecimal.ZERO;

    private BigDecimal tollCharges = BigDecimal.ZERO;

    private BigDecimal parkingCharges = BigDecimal.ZERO;

    private BigDecimal discount = BigDecimal.ZERO;

    private String promoCode;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    private String specialInstructions;

    private String cancellationReason;

    private Integer userRating;

    private String userFeedback;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime confirmedAt;

    private LocalDateTime driverAssignedAt;

    private LocalDateTime startedAt;

    private LocalDateTime completedAt;

    private LocalDateTime cancelledAt;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public OutstationRoute getRoute() { return route; }
    public void setRoute(OutstationRoute route) { this.route = route; }

    public String getFromCity() { return fromCity; }
    public void setFromCity(String fromCity) { this.fromCity = fromCity; }

    public String getToCity() { return toCity; }
    public void setToCity(String toCity) { this.toCity = toCity; }

    public Double getFromLatitude() { return fromLatitude; }
    public void setFromLatitude(Double fromLatitude) { this.fromLatitude = fromLatitude; }

    public Double getFromLongitude() { return fromLongitude; }
    public void setFromLongitude(Double fromLongitude) { this.fromLongitude = fromLongitude; }

    public Double getToLatitude() { return toLatitude; }
    public void setToLatitude(Double toLatitude) { this.toLatitude = toLatitude; }

    public Double getToLongitude() { return toLongitude; }
    public void setToLongitude(Double toLongitude) { this.toLongitude = toLongitude; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public String getDropAddress() { return dropAddress; }
    public void setDropAddress(String dropAddress) { this.dropAddress = dropAddress; }

    public TripType getTripType() { return tripType; }
    public void setTripType(TripType tripType) { this.tripType = tripType; }

    public VehicleType getVehicleType() { return vehicleType; }
    public void setVehicleType(VehicleType vehicleType) { this.vehicleType = vehicleType; }

    public LocalDate getDepartureDate() { return departureDate; }
    public void setDepartureDate(LocalDate departureDate) { this.departureDate = departureDate; }

    public LocalDate getReturnDate() { return returnDate; }
    public void setReturnDate(LocalDate returnDate) { this.returnDate = returnDate; }

    public Integer getPassengers() { return passengers; }
    public void setPassengers(Integer passengers) { this.passengers = passengers; }

    public OutstationBookingStatus getStatus() { return status; }
    public void setStatus(OutstationBookingStatus status) { this.status = status; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getDriverPhone() { return driverPhone; }
    public void setDriverPhone(String driverPhone) { this.driverPhone = driverPhone; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getVehicleModel() { return vehicleModel; }
    public void setVehicleModel(String vehicleModel) { this.vehicleModel = vehicleModel; }

    public BigDecimal getDistance() { return distance; }
    public void setDistance(BigDecimal distance) { this.distance = distance; }

    public BigDecimal getEstimatedFare() { return estimatedFare; }
    public void setEstimatedFare(BigDecimal estimatedFare) { this.estimatedFare = estimatedFare; }

    public BigDecimal getActualFare() { return actualFare; }
    public void setActualFare(BigDecimal actualFare) { this.actualFare = actualFare; }

    public BigDecimal getPerKmRate() { return perKmRate; }
    public void setPerKmRate(BigDecimal perKmRate) { this.perKmRate = perKmRate; }

    public BigDecimal getDriverAllowance() { return driverAllowance; }
    public void setDriverAllowance(BigDecimal driverAllowance) { this.driverAllowance = driverAllowance; }

    public BigDecimal getNightCharge() { return nightCharge; }
    public void setNightCharge(BigDecimal nightCharge) { this.nightCharge = nightCharge; }

    public BigDecimal getStateTax() { return stateTax; }
    public void setStateTax(BigDecimal stateTax) { this.stateTax = stateTax; }

    public BigDecimal getTollCharges() { return tollCharges; }
    public void setTollCharges(BigDecimal tollCharges) { this.tollCharges = tollCharges; }

    public BigDecimal getParkingCharges() { return parkingCharges; }
    public void setParkingCharges(BigDecimal parkingCharges) { this.parkingCharges = parkingCharges; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public String getPromoCode() { return promoCode; }
    public void setPromoCode(String promoCode) { this.promoCode = promoCode; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getSpecialInstructions() { return specialInstructions; }
    public void setSpecialInstructions(String specialInstructions) { this.specialInstructions = specialInstructions; }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }

    public Integer getUserRating() { return userRating; }
    public void setUserRating(Integer userRating) { this.userRating = userRating; }

    public String getUserFeedback() { return userFeedback; }
    public void setUserFeedback(String userFeedback) { this.userFeedback = userFeedback; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getConfirmedAt() { return confirmedAt; }
    public void setConfirmedAt(LocalDateTime confirmedAt) { this.confirmedAt = confirmedAt; }

    public LocalDateTime getDriverAssignedAt() { return driverAssignedAt; }
    public void setDriverAssignedAt(LocalDateTime driverAssignedAt) { this.driverAssignedAt = driverAssignedAt; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    // Helper methods
    public String getEffectiveFromCity() {
        return route != null ? route.getFromCity() : fromCity;
    }

    public String getEffectiveToCity() {
        return route != null ? route.getToCity() : toCity;
    }

    public int getTripDays() {
        if (tripType == TripType.ONE_WAY || returnDate == null) {
            return 1;
        }
        return (int) java.time.temporal.ChronoUnit.DAYS.between(departureDate, returnDate) + 1;
    }
}
