package com.ride.enjoy.user.enums;

public enum LoyaltyTier {
    BRONZE(0, 0.0, false, false, "Bronze"),
    SILVER(500, 5.0, false, false, "Silver"),
    GOLD(2000, 10.0, true, false, "Gold"),
    PLATINUM(5000, 15.0, true, true, "Platinum");

    private final int pointsRequired;
    private final double bonusPercentage;
    private final boolean prioritySupport;
    private final boolean dedicatedSupport;
    private final String displayName;

    LoyaltyTier(int pointsRequired, double bonusPercentage, boolean prioritySupport,
                boolean dedicatedSupport, String displayName) {
        this.pointsRequired = pointsRequired;
        this.bonusPercentage = bonusPercentage;
        this.prioritySupport = prioritySupport;
        this.dedicatedSupport = dedicatedSupport;
        this.displayName = displayName;
    }

    public int getPointsRequired() {
        return pointsRequired;
    }

    public double getBonusPercentage() {
        return bonusPercentage;
    }

    public boolean hasPrioritySupport() {
        return prioritySupport;
    }

    public boolean hasDedicatedSupport() {
        return dedicatedSupport;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static LoyaltyTier fromLifetimePoints(int lifetimePoints) {
        if (lifetimePoints >= PLATINUM.pointsRequired) {
            return PLATINUM;
        } else if (lifetimePoints >= GOLD.pointsRequired) {
            return GOLD;
        } else if (lifetimePoints >= SILVER.pointsRequired) {
            return SILVER;
        }
        return BRONZE;
    }

    public LoyaltyTier getNextTier() {
        return switch (this) {
            case BRONZE -> SILVER;
            case SILVER -> GOLD;
            case GOLD -> PLATINUM;
            case PLATINUM -> null;
        };
    }
}
