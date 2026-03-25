package com.ride.enjoy.booking.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sos_alerts")
public class SOSAlert {

    public enum SOSStatus {
        ACTIVE,
        RESPONDING,
        RESOLVED,
        CANCELLED,
        FALSE_ALARM
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long rideId;

    @Column(nullable = false)
    private Long userId;

    private Long driverId;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    private String address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SOSStatus status = SOSStatus.ACTIVE;

    @Column(nullable = false, updatable = false)
    private LocalDateTime triggeredAt = LocalDateTime.now();

    private LocalDateTime respondedAt;

    private LocalDateTime resolvedAt;

    @Column(columnDefinition = "TEXT")
    private String responders;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private boolean policeNotified = false;

    private boolean contactsNotified = false;

    private String resolvedBy;

    private String resolutionNotes;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getRideId() { return rideId; }
    public void setRideId(Long rideId) { this.rideId = rideId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public SOSStatus getStatus() { return status; }
    public void setStatus(SOSStatus status) { this.status = status; }

    public LocalDateTime getTriggeredAt() { return triggeredAt; }
    public void setTriggeredAt(LocalDateTime triggeredAt) { this.triggeredAt = triggeredAt; }

    public LocalDateTime getRespondedAt() { return respondedAt; }
    public void setRespondedAt(LocalDateTime respondedAt) { this.respondedAt = respondedAt; }

    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }

    public String getResponders() { return responders; }
    public void setResponders(String responders) { this.responders = responders; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public boolean isPoliceNotified() { return policeNotified; }
    public void setPoliceNotified(boolean policeNotified) { this.policeNotified = policeNotified; }

    public boolean isContactsNotified() { return contactsNotified; }
    public void setContactsNotified(boolean contactsNotified) { this.contactsNotified = contactsNotified; }

    public String getResolvedBy() { return resolvedBy; }
    public void setResolvedBy(String resolvedBy) { this.resolvedBy = resolvedBy; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
}
