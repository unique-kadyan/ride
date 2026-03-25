package com.ride.enjoy.booking.enums;

/**
 * Enum representing the status of a fare split participant.
 */
public enum ParticipantStatus {
    /**
     * Participant has been invited but not yet responded.
     */
    PENDING,

    /**
     * Participant has accepted the split request.
     */
    ACCEPTED,

    /**
     * Participant has rejected the split request.
     */
    REJECTED,

    /**
     * Participant has completed their payment.
     */
    PAID,

    /**
     * Payment failed for this participant.
     */
    PAYMENT_FAILED,

    /**
     * Invitation expired without response.
     */
    EXPIRED
}
