package com.ride.enjoy.booking.controller;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.SOSAlert.SOSStatus;
import com.ride.enjoy.booking.entity.SafetyIncident.IncidentStatus;
import com.ride.enjoy.booking.service.SafetyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/safety")
public class SafetyController {

    private final SafetyService safetyService;

    public SafetyController(SafetyService safetyService) {
        this.safetyService = safetyService;
    }

    // ==================== SOS ENDPOINTS ====================

    @PostMapping("/sos")
    public ResponseEntity<SOSResponse> triggerSOS(@Valid @RequestBody SOSRequest request) {
        return ResponseEntity.ok(safetyService.triggerSOS(request));
    }

    @PostMapping("/sos/{alertId}/cancel")
    public ResponseEntity<SOSResponse> cancelSOS(
            @PathVariable Long alertId,
            @RequestParam Long userId) {
        return ResponseEntity.ok(safetyService.cancelSOS(alertId, userId));
    }

    @PatchMapping("/sos/{alertId}/status")
    public ResponseEntity<SOSResponse> updateSOSStatus(
            @PathVariable Long alertId,
            @RequestParam SOSStatus status,
            @RequestParam(required = false) String notes,
            @RequestParam(required = false) String resolvedBy) {
        return ResponseEntity.ok(safetyService.updateSOSStatus(alertId, status, notes, resolvedBy));
    }

    @GetMapping("/sos/active")
    public ResponseEntity<List<SOSResponse>> getActiveSOSAlerts() {
        return ResponseEntity.ok(safetyService.getActiveSOSAlerts());
    }

    @GetMapping("/sos/user/{userId}")
    public ResponseEntity<List<SOSResponse>> getUserSOSHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(safetyService.getSOSAlertsByUser(userId));
    }

    // ==================== TRIP SHARE ENDPOINTS ====================

    @PostMapping("/share-trip")
    public ResponseEntity<TripShareResponse> shareTripWithContact(@Valid @RequestBody TripShareRequest request) {
        return ResponseEntity.ok(safetyService.shareTripWithContact(request));
    }

    @PostMapping("/share-trip/{rideId}/trusted-contacts")
    public ResponseEntity<TripShareResponse> shareWithTrustedContacts(
            @PathVariable Long rideId,
            @RequestParam Long userId) {
        TripShareResponse response = safetyService.shareWithTrustedContacts(rideId, userId);
        if (response == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/trip/{token}")
    public ResponseEntity<SharedTripViewResponse> viewSharedTrip(@PathVariable String token) {
        return ResponseEntity.ok(safetyService.getSharedTrip(token));
    }

    @DeleteMapping("/share/{shareId}")
    public ResponseEntity<Void> deactivateShare(
            @PathVariable Long shareId,
            @RequestParam Long userId) {
        safetyService.deactivateShare(shareId, userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/ride/{rideId}/shares")
    public ResponseEntity<List<TripShareResponse>> getRideShares(@PathVariable Long rideId) {
        return ResponseEntity.ok(safetyService.getRideShares(rideId));
    }

    // ==================== TRUSTED CONTACTS ENDPOINTS ====================

    @PostMapping("/contacts")
    public ResponseEntity<TrustedContactResponse> addTrustedContact(@Valid @RequestBody TrustedContactRequest request) {
        return ResponseEntity.ok(safetyService.addTrustedContact(request));
    }

    @PutMapping("/contacts/{contactId}")
    public ResponseEntity<TrustedContactResponse> updateTrustedContact(
            @PathVariable Long contactId,
            @Valid @RequestBody TrustedContactRequest request) {
        return ResponseEntity.ok(safetyService.updateTrustedContact(contactId, request));
    }

    @DeleteMapping("/contacts/{contactId}")
    public ResponseEntity<Void> deleteTrustedContact(
            @PathVariable Long contactId,
            @RequestParam Long userId) {
        safetyService.deleteTrustedContact(contactId, userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/contacts/{userId}")
    public ResponseEntity<List<TrustedContactResponse>> getUserTrustedContacts(@PathVariable Long userId) {
        return ResponseEntity.ok(safetyService.getUserTrustedContacts(userId));
    }

    // ==================== INCIDENT REPORT ENDPOINTS ====================

    @PostMapping("/report")
    public ResponseEntity<IncidentResponse> reportIncident(@Valid @RequestBody IncidentReportRequest request) {
        return ResponseEntity.ok(safetyService.reportIncident(request));
    }

    @GetMapping("/incidents/{incidentId}")
    public ResponseEntity<IncidentResponse> getIncident(@PathVariable Long incidentId) {
        return ResponseEntity.ok(safetyService.getIncident(incidentId));
    }

    @PatchMapping("/incidents/{incidentId}/status")
    public ResponseEntity<IncidentResponse> updateIncidentStatus(
            @PathVariable Long incidentId,
            @RequestParam IncidentStatus status,
            @RequestParam(required = false) String actionTaken,
            @RequestParam(required = false) String reviewedBy) {
        return ResponseEntity.ok(safetyService.updateIncidentStatus(incidentId, status, actionTaken, reviewedBy));
    }

    @GetMapping("/incidents/open")
    public ResponseEntity<List<IncidentResponse>> getOpenIncidents() {
        return ResponseEntity.ok(safetyService.getOpenIncidents());
    }

    @GetMapping("/incidents/reporter/{reporterId}")
    public ResponseEntity<List<IncidentResponse>> getIncidentsByReporter(@PathVariable Long reporterId) {
        return ResponseEntity.ok(safetyService.getIncidentsByReporter(reporterId));
    }

    // ==================== STATISTICS ENDPOINT ====================

    @GetMapping("/stats")
    public ResponseEntity<SafetyStatsResponse> getSafetyStats() {
        return ResponseEntity.ok(safetyService.getSafetyStats());
    }
}
