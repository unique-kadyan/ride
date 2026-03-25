package com.ride.enjoy.booking.entity;

import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.RideStatus;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "rides")
public class Ride {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    private Long driverId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RideStatus status = RideStatus.REQUESTED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleType vehicleType;

    @Column(nullable = false)
    private Double pickupLatitude;

    @Column(nullable = false)
    private Double pickupLongitude;

    @Column(nullable = false)
    private String pickupAddress;

    @Column(nullable = false)
    private Double dropLatitude;

    @Column(nullable = false)
    private Double dropLongitude;

    @Column(nullable = false)
    private String dropAddress;

    private BigDecimal estimatedFare;

    private BigDecimal actualFare;

    private BigDecimal distance;

    private Integer estimatedDuration;

    private Integer actualDuration;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    private String promoCode;

    private BigDecimal discount = BigDecimal.ZERO;

    private String cancellationReason;

    private Integer userRating;

    private Integer driverRating;

    private String userFeedback;

    private String driverFeedback;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime driverAssignedAt;

    private LocalDateTime driverArrivedAt;

    private LocalDateTime startedAt;

    private LocalDateTime completedAt;

    private LocalDateTime cancelledAt;

    // Scheduled Ride Fields
    @Column(nullable = false)
    private boolean scheduled = false;

    private LocalDateTime scheduledPickupTime;

    private LocalDateTime scheduledReminderSentAt;

    private boolean driverNotifiedForScheduled = false;

    private BigDecimal scheduledRidePremium = BigDecimal.ZERO;

    // Pool Ride Fields
    @Column(nullable = false)
    private boolean poolRide = false;

    private Long poolId;

    private BigDecimal poolDiscount = BigDecimal.ZERO;

    private Integer poolPickupOrder;

    private Integer poolDropOrder;

    // Multi-stop Ride Fields
    @OneToMany(mappedBy = "ride", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("stopOrder ASC")
    private java.util.List<RideStop> stops = new java.util.ArrayList<>();

    @Column(nullable = false)
    private int totalStops = 0;

    @Column(nullable = false)
    private int currentStopIndex = 0;

    @Column(nullable = false)
    private boolean multiStop = false;

    private BigDecimal stopCharges = BigDecimal.ZERO;

    private BigDecimal waitTimeCharges = BigDecimal.ZERO;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public RideStatus getStatus() { return status; }
    public void setStatus(RideStatus status) { this.status = status; }

    public VehicleType getVehicleType() { return vehicleType; }
    public void setVehicleType(VehicleType vehicleType) { this.vehicleType = vehicleType; }

    public Double getPickupLatitude() { return pickupLatitude; }
    public void setPickupLatitude(Double pickupLatitude) { this.pickupLatitude = pickupLatitude; }

    public Double getPickupLongitude() { return pickupLongitude; }
    public void setPickupLongitude(Double pickupLongitude) { this.pickupLongitude = pickupLongitude; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public Double getDropLatitude() { return dropLatitude; }
    public void setDropLatitude(Double dropLatitude) { this.dropLatitude = dropLatitude; }

    public Double getDropLongitude() { return dropLongitude; }
    public void setDropLongitude(Double dropLongitude) { this.dropLongitude = dropLongitude; }

    public String getDropAddress() { return dropAddress; }
    public void setDropAddress(String dropAddress) { this.dropAddress = dropAddress; }

    public BigDecimal getEstimatedFare() { return estimatedFare; }
    public void setEstimatedFare(BigDecimal estimatedFare) { this.estimatedFare = estimatedFare; }

    public BigDecimal getActualFare() { return actualFare; }
    public void setActualFare(BigDecimal actualFare) { this.actualFare = actualFare; }

    public BigDecimal getDistance() { return distance; }
    public void setDistance(BigDecimal distance) { this.distance = distance; }

    public Integer getEstimatedDuration() { return estimatedDuration; }
    public void setEstimatedDuration(Integer estimatedDuration) { this.estimatedDuration = estimatedDuration; }

    public Integer getActualDuration() { return actualDuration; }
    public void setActualDuration(Integer actualDuration) { this.actualDuration = actualDuration; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPromoCode() { return promoCode; }
    public void setPromoCode(String promoCode) { this.promoCode = promoCode; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }

    public Integer getUserRating() { return userRating; }
    public void setUserRating(Integer userRating) { this.userRating = userRating; }

    public Integer getDriverRating() { return driverRating; }
    public void setDriverRating(Integer driverRating) { this.driverRating = driverRating; }

    public String getUserFeedback() { return userFeedback; }
    public void setUserFeedback(String userFeedback) { this.userFeedback = userFeedback; }

    public String getDriverFeedback() { return driverFeedback; }
    public void setDriverFeedback(String driverFeedback) { this.driverFeedback = driverFeedback; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getDriverAssignedAt() { return driverAssignedAt; }
    public void setDriverAssignedAt(LocalDateTime driverAssignedAt) { this.driverAssignedAt = driverAssignedAt; }

    public LocalDateTime getDriverArrivedAt() { return driverArrivedAt; }
    public void setDriverArrivedAt(LocalDateTime driverArrivedAt) { this.driverArrivedAt = driverArrivedAt; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    public boolean isScheduled() { return scheduled; }
    public void setScheduled(boolean scheduled) { this.scheduled = scheduled; }

    public LocalDateTime getScheduledPickupTime() { return scheduledPickupTime; }
    public void setScheduledPickupTime(LocalDateTime scheduledPickupTime) { this.scheduledPickupTime = scheduledPickupTime; }

    public LocalDateTime getScheduledReminderSentAt() { return scheduledReminderSentAt; }
    public void setScheduledReminderSentAt(LocalDateTime scheduledReminderSentAt) { this.scheduledReminderSentAt = scheduledReminderSentAt; }

    public boolean isDriverNotifiedForScheduled() { return driverNotifiedForScheduled; }
    public void setDriverNotifiedForScheduled(boolean driverNotifiedForScheduled) { this.driverNotifiedForScheduled = driverNotifiedForScheduled; }

    public BigDecimal getScheduledRidePremium() { return scheduledRidePremium; }
    public void setScheduledRidePremium(BigDecimal scheduledRidePremium) { this.scheduledRidePremium = scheduledRidePremium; }

    public boolean isPoolRide() { return poolRide; }
    public void setPoolRide(boolean poolRide) { this.poolRide = poolRide; }

    public Long getPoolId() { return poolId; }
    public void setPoolId(Long poolId) { this.poolId = poolId; }

    public BigDecimal getPoolDiscount() { return poolDiscount; }
    public void setPoolDiscount(BigDecimal poolDiscount) { this.poolDiscount = poolDiscount; }

    public Integer getPoolPickupOrder() { return poolPickupOrder; }
    public void setPoolPickupOrder(Integer poolPickupOrder) { this.poolPickupOrder = poolPickupOrder; }

    public Integer getPoolDropOrder() { return poolDropOrder; }
    public void setPoolDropOrder(Integer poolDropOrder) { this.poolDropOrder = poolDropOrder; }

    // Multi-stop Ride Getters and Setters
    public java.util.List<RideStop> getStops() { return stops; }
    public void setStops(java.util.List<RideStop> stops) { this.stops = stops; }

    public int getTotalStops() { return totalStops; }
    public void setTotalStops(int totalStops) { this.totalStops = totalStops; }

    public int getCurrentStopIndex() { return currentStopIndex; }
    public void setCurrentStopIndex(int currentStopIndex) { this.currentStopIndex = currentStopIndex; }

    public boolean isMultiStop() { return multiStop; }
    public void setMultiStop(boolean multiStop) { this.multiStop = multiStop; }

    public BigDecimal getStopCharges() { return stopCharges; }
    public void setStopCharges(BigDecimal stopCharges) { this.stopCharges = stopCharges; }

    public BigDecimal getWaitTimeCharges() { return waitTimeCharges; }
    public void setWaitTimeCharges(BigDecimal waitTimeCharges) { this.waitTimeCharges = waitTimeCharges; }

    public void addStop(RideStop stop) {
        stops.add(stop);
        stop.setRide(this);
        this.totalStops = stops.size();
    }

    public void removeStop(RideStop stop) {
        stops.remove(stop);
        stop.setRide(null);
        this.totalStops = stops.size();
    }

    // Helper methods for scheduled rides
    public boolean isScheduledRide() {
        return scheduled && scheduledPickupTime != null;
    }

    public boolean isReadyForDriverAssignment() {
        if (!scheduled) return true;
        return LocalDateTime.now().isAfter(scheduledPickupTime.minusMinutes(30));
    }
}
