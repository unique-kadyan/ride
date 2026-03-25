package com.ride.enjoy.booking.controller;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.service.FareSplitService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
public class FareSplitController {

    private final FareSplitService fareSplitService;

    public FareSplitController(FareSplitService fareSplitService) {
        this.fareSplitService = fareSplitService;
    }

    /**
     * Initiates a fare split for a completed ride.
     * POST /api/rides/{rideId}/split
     */
    @PostMapping("/{rideId}/split")
    public ResponseEntity<FareSplitResponse> initiateFareSplit(
            @PathVariable Long rideId,
            @Valid @RequestBody InitiateFareSplitRequest request) {
        return ResponseEntity.ok(fareSplitService.initiateFareSplit(rideId, request));
    }

    /**
     * Adds a participant to an existing fare split.
     * POST /api/rides/{rideId}/split/add
     */
    @PostMapping("/{rideId}/split/add")
    public ResponseEntity<FareSplitResponse> addParticipant(
            @PathVariable Long rideId,
            @Valid @RequestBody AddParticipantRequest request) {
        return ResponseEntity.ok(fareSplitService.addSplitParticipant(rideId, request));
    }

    /**
     * Gets the fare split details for a ride.
     * GET /api/rides/{rideId}/split
     */
    @GetMapping("/{rideId}/split")
    public ResponseEntity<FareSplitResponse> getFareSplit(@PathVariable Long rideId) {
        return ResponseEntity.ok(fareSplitService.getFareSplit(rideId));
    }

    /**
     * Participant accepts the split request.
     * POST /api/rides/split/{splitId}/accept
     */
    @PostMapping("/split/{splitId}/accept")
    public ResponseEntity<FareSplitResponse> acceptSplit(
            @PathVariable Long splitId,
            @Valid @RequestBody SplitAcceptRejectRequest request) {
        return ResponseEntity.ok(fareSplitService.acceptSplit(splitId, request));
    }

    /**
     * Participant rejects the split request.
     * POST /api/rides/split/{splitId}/reject
     */
    @PostMapping("/split/{splitId}/reject")
    public ResponseEntity<FareSplitResponse> rejectSplit(
            @PathVariable Long splitId,
            @Valid @RequestBody SplitAcceptRejectRequest request) {
        return ResponseEntity.ok(fareSplitService.rejectSplit(splitId, request));
    }

    /**
     * Gets fare split by ID.
     * GET /api/rides/split/{splitId}
     */
    @GetMapping("/split/{splitId}")
    public ResponseEntity<FareSplitResponse> getFareSplitById(@PathVariable Long splitId) {
        return ResponseEntity.ok(fareSplitService.getFareSplitById(splitId));
    }

    /**
     * Sends reminder to unpaid participants.
     * POST /api/rides/split/{splitId}/remind
     */
    @PostMapping("/split/{splitId}/remind")
    public ResponseEntity<Void> sendReminder(@PathVariable Long splitId) {
        fareSplitService.sendReminder(splitId);
        return ResponseEntity.ok().build();
    }

    /**
     * Gets pending split requests for a user.
     * GET /api/rides/split/pending/{userId}
     */
    @GetMapping("/split/pending/{userId}")
    public ResponseEntity<List<FareSplitResponse>> getPendingSplits(@PathVariable Long userId) {
        return ResponseEntity.ok(fareSplitService.getPendingSplitsForUser(userId));
    }

    /**
     * Processes payment for a participant.
     * POST /api/rides/split/{splitId}/pay/{participantId}
     */
    @PostMapping("/split/{splitId}/pay/{participantId}")
    public ResponseEntity<FareSplitResponse> processPayment(
            @PathVariable Long splitId,
            @PathVariable Long participantId,
            @RequestParam String transactionId) {
        return ResponseEntity.ok(fareSplitService.processIndividualPayment(splitId, participantId, transactionId));
    }

    /**
     * Payment endpoint for non-app users using payment token.
     * GET /api/rides/split/payment/{token}
     */
    @GetMapping("/split/payment/{token}")
    public ResponseEntity<FareSplitResponse> getPaymentDetails(@PathVariable String token) {
        // This would return payment details for the web payment page
        // Implementation would look up participant by token and return split details
        return ResponseEntity.ok().build();
    }
}
