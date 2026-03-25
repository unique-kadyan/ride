package com.ride.enjoy.booking.enums;

/**
 * Enum representing the different types of fare splitting.
 */
public enum SplitType {
    /**
     * Split fare equally among all participants.
     */
    EQUAL,

    /**
     * Custom amounts specified for each participant.
     */
    CUSTOM,

    /**
     * Split based on distance traveled by each participant.
     */
    BY_DISTANCE
}
