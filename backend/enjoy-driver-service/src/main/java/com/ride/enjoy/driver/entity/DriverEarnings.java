package com.ride.enjoy.driver.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "driver_earnings",
       uniqueConstraints = @UniqueConstraint(columnNames = {"driver_id", "earnings_date"}))
public class DriverEarnings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "driver_id", nullable = false)
    private Long driverId;

    @Column(name = "earnings_date", nullable = false)
    private LocalDate earningsDate;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal grossEarnings = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal commission = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal netEarnings = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal tips = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal incentiveBonus = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer ridesCompleted = 0;

    @Column(nullable = false)
    private Integer onlineMinutes = 0;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal cancellationFees = BigDecimal.ZERO;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getDriverId() {
        return driverId;
    }

    public void setDriverId(Long driverId) {
        this.driverId = driverId;
    }

    public LocalDate getEarningsDate() {
        return earningsDate;
    }

    public void setEarningsDate(LocalDate earningsDate) {
        this.earningsDate = earningsDate;
    }

    public BigDecimal getGrossEarnings() {
        return grossEarnings;
    }

    public void setGrossEarnings(BigDecimal grossEarnings) {
        this.grossEarnings = grossEarnings;
    }

    public BigDecimal getCommission() {
        return commission;
    }

    public void setCommission(BigDecimal commission) {
        this.commission = commission;
    }

    public BigDecimal getNetEarnings() {
        return netEarnings;
    }

    public void setNetEarnings(BigDecimal netEarnings) {
        this.netEarnings = netEarnings;
    }

    public BigDecimal getTips() {
        return tips;
    }

    public void setTips(BigDecimal tips) {
        this.tips = tips;
    }

    public BigDecimal getIncentiveBonus() {
        return incentiveBonus;
    }

    public void setIncentiveBonus(BigDecimal incentiveBonus) {
        this.incentiveBonus = incentiveBonus;
    }

    public Integer getRidesCompleted() {
        return ridesCompleted;
    }

    public void setRidesCompleted(Integer ridesCompleted) {
        this.ridesCompleted = ridesCompleted;
    }

    public Integer getOnlineMinutes() {
        return onlineMinutes;
    }

    public void setOnlineMinutes(Integer onlineMinutes) {
        this.onlineMinutes = onlineMinutes;
    }

    public BigDecimal getCancellationFees() {
        return cancellationFees;
    }

    public void setCancellationFees(BigDecimal cancellationFees) {
        this.cancellationFees = cancellationFees;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
