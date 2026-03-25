package com.ride.enjoy.booking.entity;

import com.ride.enjoy.booking.enums.ParticipantStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "fare_split_participants")
public class FareSplitParticipant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fare_split_id", nullable = false)
    private FareSplit fareSplit;

    /**
     * User ID if the participant is a registered app user.
     * Can be null for non-app users who receive SMS invites.
     */
    private Long userId;

    @Column(nullable = false)
    private String phone;

    /**
     * Optional name for display purposes.
     */
    private String name;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ParticipantStatus status = ParticipantStatus.PENDING;

    /**
     * Unique token for non-app users to access payment link.
     */
    private String paymentToken;

    /**
     * Payment transaction ID after successful payment.
     */
    private String paymentTransactionId;

    private LocalDateTime invitedAt;

    private LocalDateTime respondedAt;

    private LocalDateTime paidAt;

    private LocalDateTime reminderSentAt;

    private Integer reminderCount = 0;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public FareSplit getFareSplit() { return fareSplit; }
    public void setFareSplit(FareSplit fareSplit) { this.fareSplit = fareSplit; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public ParticipantStatus getStatus() { return status; }
    public void setStatus(ParticipantStatus status) { this.status = status; }

    public String getPaymentToken() { return paymentToken; }
    public void setPaymentToken(String paymentToken) { this.paymentToken = paymentToken; }

    public String getPaymentTransactionId() { return paymentTransactionId; }
    public void setPaymentTransactionId(String paymentTransactionId) { this.paymentTransactionId = paymentTransactionId; }

    public LocalDateTime getInvitedAt() { return invitedAt; }
    public void setInvitedAt(LocalDateTime invitedAt) { this.invitedAt = invitedAt; }

    public LocalDateTime getRespondedAt() { return respondedAt; }
    public void setRespondedAt(LocalDateTime respondedAt) { this.respondedAt = respondedAt; }

    public LocalDateTime getPaidAt() { return paidAt; }
    public void setPaidAt(LocalDateTime paidAt) { this.paidAt = paidAt; }

    public LocalDateTime getReminderSentAt() { return reminderSentAt; }
    public void setReminderSentAt(LocalDateTime reminderSentAt) { this.reminderSentAt = reminderSentAt; }

    public Integer getReminderCount() { return reminderCount; }
    public void setReminderCount(Integer reminderCount) { this.reminderCount = reminderCount; }

    // Helper methods
    public boolean isAppUser() {
        return userId != null;
    }

    public boolean hasPaid() {
        return status == ParticipantStatus.PAID;
    }

    public boolean hasResponded() {
        return status != ParticipantStatus.PENDING;
    }

    public void incrementReminderCount() {
        this.reminderCount++;
        this.reminderSentAt = LocalDateTime.now();
    }
}
