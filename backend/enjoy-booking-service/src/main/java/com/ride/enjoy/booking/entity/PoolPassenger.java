package com.ride.enjoy.booking.entity;

import com.ride.enjoy.common.enums.RideStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pool_passengers")
public class PoolPassenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pool_ride_id", nullable = false)
    private PoolRide poolRide;

    // Reference to the individual ride record
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ride_id")
    private Ride ride;

    // Pickup location
    @Column(nullable = false)
    private Double pickupLatitude;

    @Column(nullable = false)
    private Double pickupLongitude;

    @Column(nullable = false)
    private String pickupAddress;

    // Drop location
    @Column(nullable = false)
    private Double dropLatitude;

    @Column(nullable = false)
    private Double dropLongitude;

    @Column(nullable = false)
    private String dropAddress;

    // Order in the optimized route
    @Column(nullable = false)
    private Integer pickupOrder = 0;

    @Column(nullable = false)
    private Integer dropOrder = 0;

    // Individual fare after pool discount
    private BigDecimal fare;

    // Original fare without discount
    private BigDecimal originalFare;

    // Discount amount
    private BigDecimal discountAmount = BigDecimal.ZERO;

    // Discount percentage applied (30-40%)
    private BigDecimal discountPercentage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PoolPassengerStatus status = PoolPassengerStatus.WAITING;

    // Masked name for privacy (e.g., "R***a")
    private String maskedName;

    // User's rating (for display to co-passengers)
    private Double userRating;

    // Estimated pickup time
    private LocalDateTime estimatedPickupTime;

    // Actual pickup time
    private LocalDateTime actualPickupTime;

    // Estimated drop time
    private LocalDateTime estimatedDropTime;

    // Actual drop time
    private LocalDateTime actualDropTime;

    // Whether this passenger created (shared) the pool ride
    @Column(nullable = false)
    private boolean poolCreator = false;

    @Column(nullable = false, updatable = false)
    private LocalDateTime joinedAt = LocalDateTime.now();

    // Passenger status enum
    public enum PoolPassengerStatus {
        WAITING,           // Waiting for ride to start
        PICKUP_NEXT,       // Next pickup in route
        PICKED_UP,         // Already in the car
        DROP_NEXT,         // Next drop in route
        DROPPED,           // Already dropped off
        CANCELLED          // Cancelled participation
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public PoolRide getPoolRide() { return poolRide; }
    public void setPoolRide(PoolRide poolRide) { this.poolRide = poolRide; }

    public Ride getRide() { return ride; }
    public void setRide(Ride ride) { this.ride = ride; }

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

    public Integer getPickupOrder() { return pickupOrder; }
    public void setPickupOrder(Integer pickupOrder) { this.pickupOrder = pickupOrder; }

    public Integer getDropOrder() { return dropOrder; }
    public void setDropOrder(Integer dropOrder) { this.dropOrder = dropOrder; }

    public BigDecimal getFare() { return fare; }
    public void setFare(BigDecimal fare) { this.fare = fare; }

    public BigDecimal getOriginalFare() { return originalFare; }
    public void setOriginalFare(BigDecimal originalFare) { this.originalFare = originalFare; }

    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }

    public BigDecimal getDiscountPercentage() { return discountPercentage; }
    public void setDiscountPercentage(BigDecimal discountPercentage) { this.discountPercentage = discountPercentage; }

    public PoolPassengerStatus getStatus() { return status; }
    public void setStatus(PoolPassengerStatus status) { this.status = status; }

    public String getMaskedName() { return maskedName; }
    public void setMaskedName(String maskedName) { this.maskedName = maskedName; }

    public Double getUserRating() { return userRating; }
    public void setUserRating(Double userRating) { this.userRating = userRating; }

    public LocalDateTime getEstimatedPickupTime() { return estimatedPickupTime; }
    public void setEstimatedPickupTime(LocalDateTime estimatedPickupTime) { this.estimatedPickupTime = estimatedPickupTime; }

    public LocalDateTime getActualPickupTime() { return actualPickupTime; }
    public void setActualPickupTime(LocalDateTime actualPickupTime) { this.actualPickupTime = actualPickupTime; }

    public LocalDateTime getEstimatedDropTime() { return estimatedDropTime; }
    public void setEstimatedDropTime(LocalDateTime estimatedDropTime) { this.estimatedDropTime = estimatedDropTime; }

    public LocalDateTime getActualDropTime() { return actualDropTime; }
    public void setActualDropTime(LocalDateTime actualDropTime) { this.actualDropTime = actualDropTime; }

    public boolean isPoolCreator() { return poolCreator; }
    public void setPoolCreator(boolean poolCreator) { this.poolCreator = poolCreator; }

    public LocalDateTime getJoinedAt() { return joinedAt; }
    public void setJoinedAt(LocalDateTime joinedAt) { this.joinedAt = joinedAt; }

    // Helper method to generate masked name
    public static String maskName(String fullName) {
        if (fullName == null || fullName.isEmpty()) {
            return "User";
        }
        String[] parts = fullName.split(" ");
        if (parts[0].length() <= 2) {
            return parts[0] + "***";
        }
        return parts[0].charAt(0) + "***" + parts[0].charAt(parts[0].length() - 1);
    }
}
