package com.ride.enjoy.user.entity;

import com.ride.enjoy.user.enums.ReferralStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "referrals")
public class Referral {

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
    private ReferralStatus status = ReferralStatus.PENDING;

    @Column(precision = 10, scale = 2)
    private BigDecimal referrerRewardAmount;

    @Column(precision = 10, scale = 2)
    private BigDecimal refereeRewardAmount;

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

    public ReferralStatus getStatus() {
        return status;
    }

    public void setStatus(ReferralStatus status) {
        this.status = status;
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
