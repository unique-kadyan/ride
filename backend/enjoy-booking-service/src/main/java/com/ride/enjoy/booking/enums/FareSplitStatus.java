package com.ride.enjoy.booking.enums;

/**
 * Enum representing the status of a fare split request.
 */
public enum FareSplitStatus {
    /**
     * Split has been initiated, waiting for participants to respond.
     */
    PENDING,

    /**
     * All participants have accepted and payments are being processed.
     */
    PROCESSING,

    /**
     * All participants have paid their share.
     */
    COMPLETED,

    /**
     * Split was cancelled by the initiator.
     */
    CANCELLED,

    /**
     * Split expired due to timeout or all rejections.
     */
    EXPIRED,

    /**
     * One or more payments failed.
     */
    PARTIALLY_PAID
}
