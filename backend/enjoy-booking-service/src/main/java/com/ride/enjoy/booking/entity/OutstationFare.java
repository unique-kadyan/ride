package com.ride.enjoy.booking.entity;

import com.ride.enjoy.common.enums.VehicleType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "outstation_fares")
public class OutstationFare {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true)
    private VehicleType vehicleType;

    @Column(nullable = false)
    private BigDecimal perKmRate;

    @Column(nullable = false)
    private BigDecimal driverAllowancePerDay; // Rs. 300/day default

    @Column(nullable = false)
    private BigDecimal nightCharge; // Rs. 200 for 10 PM - 6 AM driving

    @Column(nullable = false)
    private BigDecimal stateTaxPercentage; // As percentage

    @Column(nullable = false)
    private BigDecimal roundTripDiscountPercentage = new BigDecimal("10"); // 10% discount for round trips

    @Column(nullable = false)
    private BigDecimal minimumKmPerDay = new BigDecimal("250"); // Minimum 250 km/day for billing

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public VehicleType getVehicleType() { return vehicleType; }
    public void setVehicleType(VehicleType vehicleType) { this.vehicleType = vehicleType; }

    public BigDecimal getPerKmRate() { return perKmRate; }
    public void setPerKmRate(BigDecimal perKmRate) { this.perKmRate = perKmRate; }

    public BigDecimal getDriverAllowancePerDay() { return driverAllowancePerDay; }
    public void setDriverAllowancePerDay(BigDecimal driverAllowancePerDay) { this.driverAllowancePerDay = driverAllowancePerDay; }

    public BigDecimal getNightCharge() { return nightCharge; }
    public void setNightCharge(BigDecimal nightCharge) { this.nightCharge = nightCharge; }

    public BigDecimal getStateTaxPercentage() { return stateTaxPercentage; }
    public void setStateTaxPercentage(BigDecimal stateTaxPercentage) { this.stateTaxPercentage = stateTaxPercentage; }

    public BigDecimal getRoundTripDiscountPercentage() { return roundTripDiscountPercentage; }
    public void setRoundTripDiscountPercentage(BigDecimal roundTripDiscountPercentage) { this.roundTripDiscountPercentage = roundTripDiscountPercentage; }

    public BigDecimal getMinimumKmPerDay() { return minimumKmPerDay; }
    public void setMinimumKmPerDay(BigDecimal minimumKmPerDay) { this.minimumKmPerDay = minimumKmPerDay; }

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
