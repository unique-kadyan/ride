package com.ride.enjoy.tracking.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "driver_locations", indexes = {
    @Index(name = "idx_driver_location_driver_id", columnList = "driverId"),
    @Index(name = "idx_driver_location_timestamp", columnList = "timestamp")
})
public class DriverLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID driverId;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column
    private Double heading;

    @Column
    private Double speed;

    @Column
    private Double accuracy;

    @Column(nullable = false)
    private Instant timestamp;

    @Column
    private UUID activeRideId;

    @Column
    private Boolean isOnTrip;

    @Column
    private Boolean isOnPoolRide;

    @PrePersist
    protected void onCreate() {
        if (timestamp == null) {
            timestamp = Instant.now();
        }
    }

    public DriverLocation() {}

    public DriverLocation(UUID driverId, Double latitude, Double longitude, Double heading, Double speed) {
        this.driverId = driverId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.heading = heading;
        this.speed = speed;
        this.timestamp = Instant.now();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getDriverId() {
        return driverId;
    }

    public void setDriverId(UUID driverId) {
        this.driverId = driverId;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Double getHeading() {
        return heading;
    }

    public void setHeading(Double heading) {
        this.heading = heading;
    }

    public Double getSpeed() {
        return speed;
    }

    public void setSpeed(Double speed) {
        this.speed = speed;
    }

    public Double getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(Double accuracy) {
        this.accuracy = accuracy;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public UUID getActiveRideId() {
        return activeRideId;
    }

    public void setActiveRideId(UUID activeRideId) {
        this.activeRideId = activeRideId;
    }

    public Boolean getIsOnTrip() {
        return isOnTrip;
    }

    public void setIsOnTrip(Boolean isOnTrip) {
        this.isOnTrip = isOnTrip;
    }

    public Boolean getIsOnPoolRide() {
        return isOnPoolRide;
    }

    public void setIsOnPoolRide(Boolean isOnPoolRide) {
        this.isOnPoolRide = isOnPoolRide;
    }
}
