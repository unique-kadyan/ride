package com.ride.enjoy.booking.dto;

import java.math.BigDecimal;

public record OutstationFareBreakdown(
    BigDecimal distance,
    BigDecimal perKmRate,
    BigDecimal baseFare, // distance * perKmRate
    BigDecimal driverAllowance,
    BigDecimal nightCharge,
    BigDecimal stateTax,
    BigDecimal roundTripDiscount,
    BigDecimal tollCharges,
    BigDecimal parkingCharges,
    BigDecimal promoDiscount,
    BigDecimal totalFare
) {
    public static OutstationFareBreakdownBuilder builder() {
        return new OutstationFareBreakdownBuilder();
    }

    public static class OutstationFareBreakdownBuilder {
        private BigDecimal distance = BigDecimal.ZERO;
        private BigDecimal perKmRate = BigDecimal.ZERO;
        private BigDecimal baseFare = BigDecimal.ZERO;
        private BigDecimal driverAllowance = BigDecimal.ZERO;
        private BigDecimal nightCharge = BigDecimal.ZERO;
        private BigDecimal stateTax = BigDecimal.ZERO;
        private BigDecimal roundTripDiscount = BigDecimal.ZERO;
        private BigDecimal tollCharges = BigDecimal.ZERO;
        private BigDecimal parkingCharges = BigDecimal.ZERO;
        private BigDecimal promoDiscount = BigDecimal.ZERO;
        private BigDecimal totalFare = BigDecimal.ZERO;

        public OutstationFareBreakdownBuilder distance(BigDecimal distance) {
            this.distance = distance;
            return this;
        }

        public OutstationFareBreakdownBuilder perKmRate(BigDecimal perKmRate) {
            this.perKmRate = perKmRate;
            return this;
        }

        public OutstationFareBreakdownBuilder baseFare(BigDecimal baseFare) {
            this.baseFare = baseFare;
            return this;
        }

        public OutstationFareBreakdownBuilder driverAllowance(BigDecimal driverAllowance) {
            this.driverAllowance = driverAllowance;
            return this;
        }

        public OutstationFareBreakdownBuilder nightCharge(BigDecimal nightCharge) {
            this.nightCharge = nightCharge;
            return this;
        }

        public OutstationFareBreakdownBuilder stateTax(BigDecimal stateTax) {
            this.stateTax = stateTax;
            return this;
        }

        public OutstationFareBreakdownBuilder roundTripDiscount(BigDecimal roundTripDiscount) {
            this.roundTripDiscount = roundTripDiscount;
            return this;
        }

        public OutstationFareBreakdownBuilder tollCharges(BigDecimal tollCharges) {
            this.tollCharges = tollCharges;
            return this;
        }

        public OutstationFareBreakdownBuilder parkingCharges(BigDecimal parkingCharges) {
            this.parkingCharges = parkingCharges;
            return this;
        }

        public OutstationFareBreakdownBuilder promoDiscount(BigDecimal promoDiscount) {
            this.promoDiscount = promoDiscount;
            return this;
        }

        public OutstationFareBreakdownBuilder totalFare(BigDecimal totalFare) {
            this.totalFare = totalFare;
            return this;
        }

        public OutstationFareBreakdown build() {
            return new OutstationFareBreakdown(
                distance, perKmRate, baseFare, driverAllowance, nightCharge,
                stateTax, roundTripDiscount, tollCharges, parkingCharges,
                promoDiscount, totalFare
            );
        }
    }
}
