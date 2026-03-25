package com.ride.enjoy.user.enums;

public enum PointsTransactionType {
    EARNED("Points earned from ride"),
    BONUS("Bonus points"),
    POOL_RIDE_BONUS("Bonus points for sharing ride in pool"),
    POOL_CREATOR_BONUS("Bonus points for sharing your cab with others"),
    REDEEMED("Points redeemed for reward"),
    EXPIRED("Points expired"),
    ADJUSTMENT("Manual adjustment"),
    PAYMENT("Points used as fare payment"),
    PURCHASED("Points purchased");

    private final String description;

    PointsTransactionType(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
