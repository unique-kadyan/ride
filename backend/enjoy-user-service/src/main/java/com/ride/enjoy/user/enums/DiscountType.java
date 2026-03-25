package com.ride.enjoy.user.enums;

public enum DiscountType {
    FLAT("Flat discount"),
    PERCENTAGE("Percentage discount"),
    FREE_RIDE("Free ride up to max value");

    private final String description;

    DiscountType(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
