package com.ride.enjoy.corporate.dto;

import com.ride.enjoy.corporate.entity.CorporateInvoice;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;

public record InvoiceResponse(
    Long id,
    String invoiceNumber,
    Long corporateId,
    YearMonth billingMonth,
    int totalRides,
    BigDecimal totalAmount,
    BigDecimal taxAmount,
    BigDecimal discountAmount,
    BigDecimal netAmount,
    String status,
    LocalDateTime createdAt,
    LocalDateTime generatedAt,
    LocalDateTime sentAt,
    LocalDateTime dueDate,
    LocalDateTime paidAt,
    String paymentReference,
    String paymentMethod,
    String notes
) {
    public static InvoiceResponse from(CorporateInvoice invoice) {
        return new InvoiceResponse(
            invoice.getId(),
            invoice.getInvoiceNumber(),
            invoice.getCorporateId(),
            invoice.getBillingMonth(),
            invoice.getTotalRides(),
            invoice.getTotalAmount(),
            invoice.getTaxAmount(),
            invoice.getDiscountAmount(),
            invoice.getNetAmount(),
            invoice.getStatus().name(),
            invoice.getCreatedAt(),
            invoice.getGeneratedAt(),
            invoice.getSentAt(),
            invoice.getDueDate(),
            invoice.getPaidAt(),
            invoice.getPaymentReference(),
            invoice.getPaymentMethod(),
            invoice.getNotes()
        );
    }
}
