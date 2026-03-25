package com.ride.enjoy.driver.entity;

import com.ride.enjoy.driver.enums.DriverReferralStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "driver_referrals")
public class DriverReferral {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long referrerId;

    @Column(nullable = false)
    private Long refereeId;

    @Column(nullable = false, length = 10)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DriverReferralStatus status = DriverReferralStatus.PENDING;

    @Column(nullable = false)
    private Integer refereeRidesCompleted = 0;

    @Column(nullable = false)
    private Integer ridesRequiredForReferrerReward = 10;

    @Column(nullable = false)
    private Integer ridesRequiredForRefereeBonus = 5;

    @Column(precision = 10, scale = 2)
    private BigDecimal referrerRewardAmount;

    @Column(precision = 10, scale = 2)
    private BigDecimal refereeRewardAmount;

    private Boolean referrerRewardCredited = false;

    private Boolean refereeRewardCredited = false;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime completedAt;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getReferrerId() {
        return referrerId;
    }

    public void setReferrerId(Long referrerId) {
        this.referrerId = referrerId;
    }

    public Long getRefereeId() {
        return refereeId;
    }

    public void setRefereeId(Long refereeId) {
        this.refereeId = refereeId;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public DriverReferralStatus getStatus() {
        return status;
    }

    public void setStatus(DriverReferralStatus status) {
        this.status = status;
    }

    public Integer getRefereeRidesCompleted() {
        return refereeRidesCompleted;
    }

    public void setRefereeRidesCompleted(Integer refereeRidesCompleted) {
        this.refereeRidesCompleted = refereeRidesCompleted;
    }

    public Integer getRidesRequiredForReferrerReward() {
        return ridesRequiredForReferrerReward;
    }

    public void setRidesRequiredForReferrerReward(Integer ridesRequiredForReferrerReward) {
        this.ridesRequiredForReferrerReward = ridesRequiredForReferrerReward;
    }

    public Integer getRidesRequiredForRefereeBonus() {
        return ridesRequiredForRefereeBonus;
    }

    public void setRidesRequiredForRefereeBonus(Integer ridesRequiredForRefereeBonus) {
        this.ridesRequiredForRefereeBonus = ridesRequiredForRefereeBonus;
    }

    public BigDecimal getReferrerRewardAmount() {
        return referrerRewardAmount;
    }

    public void setReferrerRewardAmount(BigDecimal referrerRewardAmount) {
        this.referrerRewardAmount = referrerRewardAmount;
    }

    public BigDecimal getRefereeRewardAmount() {
        return refereeRewardAmount;
    }

    public void setRefereeRewardAmount(BigDecimal refereeRewardAmount) {
        this.refereeRewardAmount = refereeRewardAmount;
    }

    public Boolean getReferrerRewardCredited() {
        return referrerRewardCredited;
    }

    public void setReferrerRewardCredited(Boolean referrerRewardCredited) {
        this.referrerRewardCredited = referrerRewardCredited;
    }

    public Boolean getRefereeRewardCredited() {
        return refereeRewardCredited;
    }

    public void setRefereeRewardCredited(Boolean refereeRewardCredited) {
        this.refereeRewardCredited = refereeRewardCredited;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
