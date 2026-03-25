package com.ride.enjoy.booking.entity;

import com.ride.enjoy.common.enums.RideStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pool_rides")
public class PoolRide {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RideStatus status = RideStatus.REQUESTED;

    @Column(nullable = false)
    private Integer maxPassengers = 4;

    @Column(nullable = false)
    private Integer currentPassengers = 0;

    private Long driverId;

    // Route information - encoded polyline of the optimized route
    @Column(columnDefinition = "TEXT")
    private String routePolyline;

    // Total estimated savings for all passengers combined
    private BigDecimal estimatedSavings = BigDecimal.ZERO;

    // The general direction of the pool (in degrees, 0-360)
    private Double routeDirection;

    // Bounding box for route matching
    private Double minLatitude;
    private Double maxLatitude;
    private Double minLongitude;
    private Double maxLongitude;

    // Estimated total distance for the pool route
    private BigDecimal totalDistance;

    // Estimated total duration for the pool route in minutes
    private Integer estimatedDuration;

    @OneToMany(mappedBy = "poolRide", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("pickupOrder ASC")
    private List<PoolPassenger> passengers = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime startedAt;

    private LocalDateTime completedAt;

    // Window for accepting new passengers (in minutes from creation)
    @Column(nullable = false)
    private Integer matchingWindowMinutes = 10;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public RideStatus getStatus() { return status; }
    public void setStatus(RideStatus status) { this.status = status; }

    public Integer getMaxPassengers() { return maxPassengers; }
    public void setMaxPassengers(Integer maxPassengers) { this.maxPassengers = maxPassengers; }

    public Integer getCurrentPassengers() { return currentPassengers; }
    public void setCurrentPassengers(Integer currentPassengers) { this.currentPassengers = currentPassengers; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public String getRoutePolyline() { return routePolyline; }
    public void setRoutePolyline(String routePolyline) { this.routePolyline = routePolyline; }

    public BigDecimal getEstimatedSavings() { return estimatedSavings; }
    public void setEstimatedSavings(BigDecimal estimatedSavings) { this.estimatedSavings = estimatedSavings; }

    public Double getRouteDirection() { return routeDirection; }
    public void setRouteDirection(Double routeDirection) { this.routeDirection = routeDirection; }

    public Double getMinLatitude() { return minLatitude; }
    public void setMinLatitude(Double minLatitude) { this.minLatitude = minLatitude; }

    public Double getMaxLatitude() { return maxLatitude; }
    public void setMaxLatitude(Double maxLatitude) { this.maxLatitude = maxLatitude; }

    public Double getMinLongitude() { return minLongitude; }
    public void setMinLongitude(Double minLongitude) { this.minLongitude = minLongitude; }

    public Double getMaxLongitude() { return maxLongitude; }
    public void setMaxLongitude(Double maxLongitude) { this.maxLongitude = maxLongitude; }

    public BigDecimal getTotalDistance() { return totalDistance; }
    public void setTotalDistance(BigDecimal totalDistance) { this.totalDistance = totalDistance; }

    public Integer getEstimatedDuration() { return estimatedDuration; }
    public void setEstimatedDuration(Integer estimatedDuration) { this.estimatedDuration = estimatedDuration; }

    public List<PoolPassenger> getPassengers() { return passengers; }
    public void setPassengers(List<PoolPassenger> passengers) { this.passengers = passengers; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public Integer getMatchingWindowMinutes() { return matchingWindowMinutes; }
    public void setMatchingWindowMinutes(Integer matchingWindowMinutes) { this.matchingWindowMinutes = matchingWindowMinutes; }

    // Helper methods
    public void addPassenger(PoolPassenger passenger) {
        passengers.add(passenger);
        passenger.setPoolRide(this);
        this.currentPassengers = passengers.size();
    }

    public void removePassenger(PoolPassenger passenger) {
        passengers.remove(passenger);
        passenger.setPoolRide(null);
        this.currentPassengers = passengers.size();
    }

    public boolean canAcceptMorePassengers() {
        return currentPassengers < maxPassengers &&
               status == RideStatus.REQUESTED || status == RideStatus.SEARCHING_DRIVER;
    }

    public boolean isWithinMatchingWindow() {
        return LocalDateTime.now().isBefore(createdAt.plusMinutes(matchingWindowMinutes));
    }

    public void updateBoundingBox() {
        if (passengers.isEmpty()) return;

        minLatitude = Double.MAX_VALUE;
        maxLatitude = Double.MIN_VALUE;
        minLongitude = Double.MAX_VALUE;
        maxLongitude = Double.MIN_VALUE;

        for (PoolPassenger p : passengers) {
            minLatitude = Math.min(minLatitude, Math.min(p.getPickupLatitude(), p.getDropLatitude()));
            maxLatitude = Math.max(maxLatitude, Math.max(p.getPickupLatitude(), p.getDropLatitude()));
            minLongitude = Math.min(minLongitude, Math.min(p.getPickupLongitude(), p.getDropLongitude()));
            maxLongitude = Math.max(maxLongitude, Math.max(p.getPickupLongitude(), p.getDropLongitude()));
        }
    }
}
