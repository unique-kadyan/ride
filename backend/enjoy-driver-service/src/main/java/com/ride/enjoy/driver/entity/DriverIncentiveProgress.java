package com.ride.enjoy.driver.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "driver_incentive_progress",
       uniqueConstraints = @UniqueConstraint(columnNames = {"driver_id", "incentive_id"}))
public class DriverIncentiveProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "driver_id", nullable = false)
    private Long driverId;

    @Column(name = "incentive_id", nullable = false)
    private Long incentiveId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incentive_id", insertable = false, updatable = false)
    private Incentive incentive;

    @Column(nullable = false)
    private Integer currentProgress = 0;

    @Column(nullable = false)
    private Boolean completed = false;

    private LocalDateTime completedAt;

    private LocalDateTime claimedAt;

    @Column(precision = 10, scale = 2)
    private BigDecimal bonusEarned;

    // Track streak-specific data
    private Integer currentStreak = 0;
    private LocalDateTime lastActivityAt;

    // Track peak hour-specific data
    @Column(precision = 10, scale = 2)
    private BigDecimal peakHoursEarnings = BigDecimal.ZERO;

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

    public Long getIncentiveId() {
        return incentiveId;
    }

    public void setIncentiveId(Long incentiveId) {
        this.incentiveId = incentiveId;
    }

    public Incentive getIncentive() {
        return incentive;
    }

    public void setIncentive(Incentive incentive) {
        this.incentive = incentive;
    }

    public Integer getCurrentProgress() {
        return currentProgress;
    }

    public void setCurrentProgress(Integer currentProgress) {
        this.currentProgress = currentProgress;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getClaimedAt() {
        return claimedAt;
    }

    public void setClaimedAt(LocalDateTime claimedAt) {
        this.claimedAt = claimedAt;
    }

    public BigDecimal getBonusEarned() {
        return bonusEarned;
    }

    public void setBonusEarned(BigDecimal bonusEarned) {
        this.bonusEarned = bonusEarned;
    }

    public Integer getCurrentStreak() {
        return currentStreak;
    }

    public void setCurrentStreak(Integer currentStreak) {
        this.currentStreak = currentStreak;
    }

    public LocalDateTime getLastActivityAt() {
        return lastActivityAt;
    }

    public void setLastActivityAt(LocalDateTime lastActivityAt) {
        this.lastActivityAt = lastActivityAt;
    }

    public BigDecimal getPeakHoursEarnings() {
        return peakHoursEarnings;
    }

    public void setPeakHoursEarnings(BigDecimal peakHoursEarnings) {
        this.peakHoursEarnings = peakHoursEarnings;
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

    public boolean isClaimed() {
        return claimedAt != null;
    }

    public double getProgressPercentage(Integer target) {
        if (target == null || target == 0) return 100.0;
        return Math.min(100.0, (currentProgress * 100.0) / target);
    }
}
