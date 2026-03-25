package com.ride.enjoy.booking.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "rental_extensions")
public class RentalExtension {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rental_booking_id", nullable = false)
    private RentalBooking rentalBooking;

    private Integer additionalHours;

    private Integer additionalKms;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    private LocalDateTime requestedAt = LocalDateTime.now();

    private LocalDateTime approvedAt;

    private boolean approved = false;

    private String notes;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public RentalBooking getRentalBooking() { return rentalBooking; }
    public void setRentalBooking(RentalBooking rentalBooking) { this.rentalBooking = rentalBooking; }

    public Integer getAdditionalHours() { return additionalHours; }
    public void setAdditionalHours(Integer additionalHours) { this.additionalHours = additionalHours; }

    public Integer getAdditionalKms() { return additionalKms; }
    public void setAdditionalKms(Integer additionalKms) { this.additionalKms = additionalKms; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public LocalDateTime getRequestedAt() { return requestedAt; }
    public void setRequestedAt(LocalDateTime requestedAt) { this.requestedAt = requestedAt; }

    public LocalDateTime getApprovedAt() { return approvedAt; }
    public void setApprovedAt(LocalDateTime approvedAt) { this.approvedAt = approvedAt; }

    public boolean isApproved() { return approved; }
    public void setApproved(boolean approved) { this.approved = approved; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
