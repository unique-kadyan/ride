package com.ride.enjoy.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public class RefundRequest {

    @NotBlank(message = "Payment ID or Order ID is required")
    private String paymentIdOrOrderId;

    @NotNull(message = "Refund amount is required")
    @Positive(message = "Refund amount must be positive")
    private BigDecimal amount;

    @NotBlank(message = "Reason is required")
    private String reason;

    private boolean fullRefund = false;

    // Getters and Setters
    public String getPaymentIdOrOrderId() { return paymentIdOrOrderId; }
    public void setPaymentIdOrOrderId(String paymentIdOrOrderId) { this.paymentIdOrOrderId = paymentIdOrOrderId; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public boolean isFullRefund() { return fullRefund; }
    public void setFullRefund(boolean fullRefund) { this.fullRefund = fullRefund; }
}
