package com.ride.enjoy.booking.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "outstation_routes")
public class OutstationRoute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fromCity;

    @Column(nullable = false)
    private String toCity;

    @Column(nullable = false)
    private Double fromLatitude;

    @Column(nullable = false)
    private Double fromLongitude;

    @Column(nullable = false)
    private Double toLatitude;

    @Column(nullable = false)
    private Double toLongitude;

    @Column(nullable = false)
    private BigDecimal distance; // in kilometers

    @Column(nullable = false)
    private Integer estimatedDuration; // in minutes

    @Column(nullable = false)
    private BigDecimal basePrice;

    @Column(nullable = false)
    private boolean popular = false;

    private String imageUrl;

    private String description;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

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

    public BigDecimal getDistance() { return distance; }
    public void setDistance(BigDecimal distance) { this.distance = distance; }

    public Integer getEstimatedDuration() { return estimatedDuration; }
    public void setEstimatedDuration(Integer estimatedDuration) { this.estimatedDuration = estimatedDuration; }

    public BigDecimal getBasePrice() { return basePrice; }
    public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }

    public boolean isPopular() { return popular; }
    public void setPopular(boolean popular) { this.popular = popular; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
