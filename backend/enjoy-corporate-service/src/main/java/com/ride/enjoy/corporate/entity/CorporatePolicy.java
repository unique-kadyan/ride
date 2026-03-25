package com.ride.enjoy.corporate.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "corporate_policies")
public class CorporatePolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "corporate_id", nullable = false, unique = true)
    private Long corporateId;

    @Column(nullable = false)
    private BigDecimal maxFarePerRide = new BigDecimal("5000");

    @Column(nullable = false)
    private BigDecimal maxFarePerDay = new BigDecimal("10000");

    @Column(nullable = false)
    private BigDecimal maxFarePerMonth = new BigDecimal("50000");

    // Comma-separated vehicle types: MINI,SEDAN,SUV,PREMIUM
    @Column(nullable = false)
    private String allowedVehicleTypes = "MINI,SEDAN,SUV";

    @Column(nullable = false)
    private LocalTime allowedStartTime = LocalTime.of(6, 0);

    @Column(nullable = false)
    private LocalTime allowedEndTime = LocalTime.of(23, 0);

    // Comma-separated days: MON,TUE,WED,THU,FRI,SAT,SUN
    @Column(nullable = false)
    private String allowedDays = "MON,TUE,WED,THU,FRI";

    @Column(nullable = false)
    private boolean requireApproval = false;

    @Column(nullable = false)
    private BigDecimal approvalThreshold = new BigDecimal("2000");

    @Column(nullable = false)
    private boolean requirePurpose = true;

    @Column(nullable = false)
    private boolean allowPersonalRides = false;

    @Column(nullable = false)
    private int maxRidesPerDay = 4;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCorporateId() { return corporateId; }
    public void setCorporateId(Long corporateId) { this.corporateId = corporateId; }

    public BigDecimal getMaxFarePerRide() { return maxFarePerRide; }
    public void setMaxFarePerRide(BigDecimal maxFarePerRide) { this.maxFarePerRide = maxFarePerRide; }

    public BigDecimal getMaxFarePerDay() { return maxFarePerDay; }
    public void setMaxFarePerDay(BigDecimal maxFarePerDay) { this.maxFarePerDay = maxFarePerDay; }

    public BigDecimal getMaxFarePerMonth() { return maxFarePerMonth; }
    public void setMaxFarePerMonth(BigDecimal maxFarePerMonth) { this.maxFarePerMonth = maxFarePerMonth; }

    public String getAllowedVehicleTypes() { return allowedVehicleTypes; }
    public void setAllowedVehicleTypes(String allowedVehicleTypes) { this.allowedVehicleTypes = allowedVehicleTypes; }

    public LocalTime getAllowedStartTime() { return allowedStartTime; }
    public void setAllowedStartTime(LocalTime allowedStartTime) { this.allowedStartTime = allowedStartTime; }

    public LocalTime getAllowedEndTime() { return allowedEndTime; }
    public void setAllowedEndTime(LocalTime allowedEndTime) { this.allowedEndTime = allowedEndTime; }

    public String getAllowedDays() { return allowedDays; }
    public void setAllowedDays(String allowedDays) { this.allowedDays = allowedDays; }

    public boolean isRequireApproval() { return requireApproval; }
    public void setRequireApproval(boolean requireApproval) { this.requireApproval = requireApproval; }

    public BigDecimal getApprovalThreshold() { return approvalThreshold; }
    public void setApprovalThreshold(BigDecimal approvalThreshold) { this.approvalThreshold = approvalThreshold; }

    public boolean isRequirePurpose() { return requirePurpose; }
    public void setRequirePurpose(boolean requirePurpose) { this.requirePurpose = requirePurpose; }

    public boolean isAllowPersonalRides() { return allowPersonalRides; }
    public void setAllowPersonalRides(boolean allowPersonalRides) { this.allowPersonalRides = allowPersonalRides; }

    public int getMaxRidesPerDay() { return maxRidesPerDay; }
    public void setMaxRidesPerDay(int maxRidesPerDay) { this.maxRidesPerDay = maxRidesPerDay; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
