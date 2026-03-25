package com.ride.enjoy.booking.entity;

import com.ride.enjoy.booking.enums.FareSplitStatus;
import com.ride.enjoy.booking.enums.SplitType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fare_splits")
public class FareSplit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long rideId;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalFare;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SplitType splitType = SplitType.EQUAL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FareSplitStatus status = FareSplitStatus.PENDING;

    @Column(nullable = false)
    private Long createdBy;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    private LocalDateTime expiresAt;

    private LocalDateTime completedAt;

    @OneToMany(mappedBy = "fareSplit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<FareSplitParticipant> participants = new ArrayList<>();

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getRideId() { return rideId; }
    public void setRideId(Long rideId) { this.rideId = rideId; }

    public BigDecimal getTotalFare() { return totalFare; }
    public void setTotalFare(BigDecimal totalFare) { this.totalFare = totalFare; }

    public SplitType getSplitType() { return splitType; }
    public void setSplitType(SplitType splitType) { this.splitType = splitType; }

    public FareSplitStatus getStatus() { return status; }
    public void setStatus(FareSplitStatus status) { this.status = status; }

    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public List<FareSplitParticipant> getParticipants() { return participants; }
    public void setParticipants(List<FareSplitParticipant> participants) { this.participants = participants; }

    public void addParticipant(FareSplitParticipant participant) {
        participants.add(participant);
        participant.setFareSplit(this);
    }

    public void removeParticipant(FareSplitParticipant participant) {
        participants.remove(participant);
        participant.setFareSplit(null);
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Helper methods
    public boolean isExpired() {
        return expiresAt != null && LocalDateTime.now().isAfter(expiresAt);
    }

    public int getParticipantCount() {
        return participants.size();
    }

    public boolean allParticipantsResponded() {
        return participants.stream()
                .allMatch(p -> p.getStatus() != com.ride.enjoy.booking.enums.ParticipantStatus.PENDING);
    }

    public boolean allParticipantsPaid() {
        return participants.stream()
                .allMatch(p -> p.getStatus() == com.ride.enjoy.booking.enums.ParticipantStatus.PAID);
    }
}
