package com.ride.enjoy.user.entity;

import com.ride.enjoy.user.enums.LoyaltyTier;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "loyalty_accounts")
public class LoyaltyAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Integer points = 0;

    @Column(nullable = false)
    private Integer lifetimePoints = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoyaltyTier tier = LoyaltyTier.BRONZE;

    private LocalDateTime tierExpiresAt;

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

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Integer getPoints() {
        return points;
    }

    public void setPoints(Integer points) {
        this.points = points;
    }

    public Integer getLifetimePoints() {
        return lifetimePoints;
    }

    public void setLifetimePoints(Integer lifetimePoints) {
        this.lifetimePoints = lifetimePoints;
    }

    public LoyaltyTier getTier() {
        return tier;
    }

    public void setTier(LoyaltyTier tier) {
        this.tier = tier;
    }

    public LocalDateTime getTierExpiresAt() {
        return tierExpiresAt;
    }

    public void setTierExpiresAt(LocalDateTime tierExpiresAt) {
        this.tierExpiresAt = tierExpiresAt;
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

    // Helper methods
    public void addPoints(int pointsToAdd) {
        this.points += pointsToAdd;
        this.lifetimePoints += pointsToAdd;
    }

    public boolean deductPoints(int pointsToDeduct) {
        if (this.points >= pointsToDeduct) {
            this.points -= pointsToDeduct;
            return true;
        }
        return false;
    }

    public int getPointsToNextTier() {
        LoyaltyTier nextTier = tier.getNextTier();
        if (nextTier == null) {
            return 0;
        }
        return nextTier.getPointsRequired() - lifetimePoints;
    }
}
