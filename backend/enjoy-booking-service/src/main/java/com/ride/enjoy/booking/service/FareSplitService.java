package com.ride.enjoy.booking.service;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.FareSplit;
import com.ride.enjoy.booking.entity.FareSplitParticipant;
import com.ride.enjoy.booking.entity.Ride;
import com.ride.enjoy.booking.enums.FareSplitStatus;
import com.ride.enjoy.booking.enums.ParticipantStatus;
import com.ride.enjoy.booking.enums.SplitType;
import com.ride.enjoy.booking.exception.FareSplitException;
import com.ride.enjoy.booking.exception.RideNotFoundException;
import com.ride.enjoy.booking.repository.FareSplitParticipantRepository;
import com.ride.enjoy.booking.repository.FareSplitRepository;
import com.ride.enjoy.booking.repository.RideRepository;
import com.ride.enjoy.common.enums.RideStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class FareSplitService {

    private static final int SPLIT_EXPIRY_HOURS = 24;
    private static final int MAX_REMINDERS = 3;
    private static final int REMINDER_INTERVAL_HOURS = 4;

    private final FareSplitRepository fareSplitRepository;
    private final FareSplitParticipantRepository participantRepository;
    private final RideRepository rideRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public FareSplitService(
            FareSplitRepository fareSplitRepository,
            FareSplitParticipantRepository participantRepository,
            RideRepository rideRepository,
            KafkaTemplate<String, Object> kafkaTemplate) {
        this.fareSplitRepository = fareSplitRepository;
        this.participantRepository = participantRepository;
        this.rideRepository = rideRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    /**
     * Initiates a fare split for a completed ride.
     */
    @Transactional
    public FareSplitResponse initiateFareSplit(Long rideId, InitiateFareSplitRequest request) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        // Validate ride is completed
        if (ride.getStatus() != RideStatus.COMPLETED) {
            throw new FareSplitException("Can only split fare for completed rides");
        }

        // Check if split already exists for this ride
        fareSplitRepository.findActiveSplitByRideId(rideId)
                .ifPresent(s -> {
                    throw new FareSplitException("A fare split already exists for this ride");
                });

        // Validate user is the ride owner
        if (!ride.getUserId().equals(request.userId())) {
            throw new FareSplitException("Only the ride owner can initiate fare split");
        }

        BigDecimal totalFare = ride.getActualFare() != null ? ride.getActualFare() : ride.getEstimatedFare();
        if (totalFare == null || totalFare.compareTo(BigDecimal.ZERO) <= 0) {
            throw new FareSplitException("Ride fare is not available for splitting");
        }

        // Create fare split
        FareSplit fareSplit = new FareSplit();
        fareSplit.setRideId(rideId);
        fareSplit.setTotalFare(totalFare);
        fareSplit.setSplitType(request.splitType());
        fareSplit.setCreatedBy(request.userId());
        fareSplit.setExpiresAt(LocalDateTime.now().plusHours(SPLIT_EXPIRY_HOURS));

        // Add the initiator as first participant (they pay their share too)
        FareSplitParticipant initiator = new FareSplitParticipant();
        initiator.setUserId(request.userId());
        initiator.setPhone(getUserPhone(request.userId()));
        initiator.setStatus(ParticipantStatus.ACCEPTED); // Auto-accept for initiator
        initiator.setInvitedAt(LocalDateTime.now());
        initiator.setRespondedAt(LocalDateTime.now());
        fareSplit.addParticipant(initiator);

        // Add other participants
        if (request.participants() != null) {
            for (InitiateFareSplitRequest.ParticipantInfo info : request.participants()) {
                FareSplitParticipant participant = createParticipant(info);
                fareSplit.addParticipant(participant);
            }
        }

        // Calculate amounts based on split type
        calculateSplitAmounts(fareSplit);

        FareSplit savedSplit = fareSplitRepository.save(fareSplit);

        // Send notifications to participants
        sendInviteNotifications(savedSplit, ride);

        return mapToResponse(savedSplit, ride);
    }

    /**
     * Adds a participant to an existing fare split.
     */
    @Transactional
    public FareSplitResponse addSplitParticipant(Long rideId, AddParticipantRequest request) {
        FareSplit fareSplit = fareSplitRepository.findActiveSplitByRideId(rideId)
                .orElseThrow(() -> new FareSplitException("No active fare split found for this ride"));

        if (fareSplit.getStatus() != FareSplitStatus.PENDING) {
            throw new FareSplitException("Cannot add participants to a split in status: " + fareSplit.getStatus());
        }

        // Check if participant already exists
        if (participantRepository.findByFareSplitIdAndPhone(fareSplit.getId(), request.phone()).isPresent()) {
            throw new FareSplitException("Participant with this phone number already added");
        }

        FareSplitParticipant participant = new FareSplitParticipant();
        participant.setUserId(request.userId());
        participant.setPhone(request.phone());
        participant.setName(request.name());
        participant.setInvitedAt(LocalDateTime.now());

        if (request.customAmount() != null && fareSplit.getSplitType() == SplitType.CUSTOM) {
            participant.setAmount(request.customAmount());
        }

        // Generate payment token for non-app users
        if (request.userId() == null) {
            participant.setPaymentToken(UUID.randomUUID().toString());
        }

        fareSplit.addParticipant(participant);

        // Recalculate amounts
        calculateSplitAmounts(fareSplit);

        FareSplit savedSplit = fareSplitRepository.save(fareSplit);

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        // Send notification to new participant
        sendParticipantInvite(participant, savedSplit, ride);

        return mapToResponse(savedSplit, ride);
    }

    /**
     * Participant accepts the split request.
     */
    @Transactional
    public FareSplitResponse acceptSplit(Long splitId, SplitAcceptRejectRequest request) {
        FareSplit fareSplit = fareSplitRepository.findById(splitId)
                .orElseThrow(() -> new FareSplitException("Fare split not found: " + splitId));

        if (fareSplit.isExpired()) {
            fareSplit.setStatus(FareSplitStatus.EXPIRED);
            fareSplitRepository.save(fareSplit);
            throw new FareSplitException("This fare split request has expired");
        }

        FareSplitParticipant participant = findParticipant(fareSplit, request);

        if (participant.getStatus() != ParticipantStatus.PENDING) {
            throw new FareSplitException("Already responded to this split request");
        }

        participant.setStatus(ParticipantStatus.ACCEPTED);
        participant.setRespondedAt(LocalDateTime.now());
        participantRepository.save(participant);

        // Check if all participants have accepted
        updateSplitStatus(fareSplit);

        Ride ride = rideRepository.findById(fareSplit.getRideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found"));

        // Notify initiator
        sendAcceptNotification(fareSplit, participant);

        return mapToResponse(fareSplit, ride);
    }

    /**
     * Participant rejects the split request.
     */
    @Transactional
    public FareSplitResponse rejectSplit(Long splitId, SplitAcceptRejectRequest request) {
        FareSplit fareSplit = fareSplitRepository.findById(splitId)
                .orElseThrow(() -> new FareSplitException("Fare split not found: " + splitId));

        FareSplitParticipant participant = findParticipant(fareSplit, request);

        if (participant.getStatus() != ParticipantStatus.PENDING) {
            throw new FareSplitException("Already responded to this split request");
        }

        participant.setStatus(ParticipantStatus.REJECTED);
        participant.setRespondedAt(LocalDateTime.now());
        participantRepository.save(participant);

        // Recalculate amounts for remaining participants
        recalculateAfterRejection(fareSplit, participant);

        Ride ride = rideRepository.findById(fareSplit.getRideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found"));

        // Notify initiator
        sendRejectNotification(fareSplit, participant);

        return mapToResponse(fareSplit, ride);
    }

    /**
     * Gets the fare split details for a ride.
     */
    public FareSplitResponse getFareSplit(Long rideId) {
        FareSplit fareSplit = fareSplitRepository.findByRideId(rideId)
                .orElseThrow(() -> new FareSplitException("No fare split found for this ride"));

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        return mapToResponse(fareSplit, ride);
    }

    /**
     * Gets fare split by ID.
     */
    public FareSplitResponse getFareSplitById(Long splitId) {
        FareSplit fareSplit = fareSplitRepository.findById(splitId)
                .orElseThrow(() -> new FareSplitException("Fare split not found: " + splitId));

        Ride ride = rideRepository.findById(fareSplit.getRideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found"));

        return mapToResponse(fareSplit, ride);
    }

    /**
     * Sends reminder to unpaid participants.
     */
    @Transactional
    public void sendReminder(Long splitId) {
        FareSplit fareSplit = fareSplitRepository.findById(splitId)
                .orElseThrow(() -> new FareSplitException("Fare split not found: " + splitId));

        if (fareSplit.getStatus() != FareSplitStatus.PENDING &&
            fareSplit.getStatus() != FareSplitStatus.PROCESSING) {
            throw new FareSplitException("Cannot send reminders for split in status: " + fareSplit.getStatus());
        }

        Ride ride = rideRepository.findById(fareSplit.getRideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found"));

        for (FareSplitParticipant participant : fareSplit.getParticipants()) {
            if (shouldSendReminder(participant)) {
                sendReminderNotification(participant, fareSplit, ride);
                participant.incrementReminderCount();
                participantRepository.save(participant);
            }
        }
    }

    /**
     * Processes individual payment for a participant.
     */
    @Transactional
    public FareSplitResponse processIndividualPayment(Long splitId, Long participantId, String transactionId) {
        FareSplit fareSplit = fareSplitRepository.findById(splitId)
                .orElseThrow(() -> new FareSplitException("Fare split not found: " + splitId));

        FareSplitParticipant participant = fareSplit.getParticipants().stream()
                .filter(p -> p.getId().equals(participantId))
                .findFirst()
                .orElseThrow(() -> new FareSplitException("Participant not found"));

        if (participant.getStatus() != ParticipantStatus.ACCEPTED) {
            throw new FareSplitException("Participant has not accepted the split request");
        }

        participant.setStatus(ParticipantStatus.PAID);
        participant.setPaidAt(LocalDateTime.now());
        participant.setPaymentTransactionId(transactionId);
        participantRepository.save(participant);

        // Check if all have paid
        if (fareSplit.allParticipantsPaid()) {
            fareSplit.setStatus(FareSplitStatus.COMPLETED);
            fareSplit.setCompletedAt(LocalDateTime.now());
            fareSplitRepository.save(fareSplit);

            // Notify all participants that split is complete
            sendCompletionNotification(fareSplit);
        }

        Ride ride = rideRepository.findById(fareSplit.getRideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found"));

        return mapToResponse(fareSplit, ride);
    }

    /**
     * Gets pending split requests for a user.
     */
    public List<FareSplitResponse> getPendingSplitsForUser(Long userId) {
        List<FareSplit> splits = fareSplitRepository.findPendingSplitsForUser(userId);
        return splits.stream()
                .map(s -> {
                    Ride ride = rideRepository.findById(s.getRideId()).orElse(null);
                    return mapToResponse(s, ride);
                })
                .toList();
    }

    /**
     * Calculates split amounts based on split type.
     */
    public void calculateSplitAmounts(FareSplit fareSplit) {
        List<FareSplitParticipant> activeParticipants = fareSplit.getParticipants().stream()
                .filter(p -> p.getStatus() != ParticipantStatus.REJECTED)
                .toList();

        if (activeParticipants.isEmpty()) {
            return;
        }

        switch (fareSplit.getSplitType()) {
            case EQUAL -> calculateEqualSplit(fareSplit.getTotalFare(), activeParticipants);
            case CUSTOM -> validateCustomAmounts(fareSplit.getTotalFare(), activeParticipants);
            case BY_DISTANCE -> calculateByDistanceSplit(fareSplit, activeParticipants);
        }
    }

    private void calculateEqualSplit(BigDecimal totalFare, List<FareSplitParticipant> participants) {
        int count = participants.size();
        BigDecimal shareAmount = totalFare.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);

        // Handle rounding: give remainder to first participant
        BigDecimal totalAssigned = shareAmount.multiply(BigDecimal.valueOf(count));
        BigDecimal remainder = totalFare.subtract(totalAssigned);

        for (int i = 0; i < participants.size(); i++) {
            BigDecimal amount = shareAmount;
            if (i == 0 && remainder.compareTo(BigDecimal.ZERO) != 0) {
                amount = amount.add(remainder);
            }
            participants.get(i).setAmount(amount);
        }
    }

    private void validateCustomAmounts(BigDecimal totalFare, List<FareSplitParticipant> participants) {
        BigDecimal sum = participants.stream()
                .map(FareSplitParticipant::getAmount)
                .filter(a -> a != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (sum.compareTo(totalFare) != 0) {
            throw new FareSplitException("Custom amounts must sum to total fare: " + totalFare);
        }
    }

    private void calculateByDistanceSplit(FareSplit fareSplit, List<FareSplitParticipant> participants) {
        // For BY_DISTANCE, we need waypoint information
        // For now, fall back to equal split
        // This can be enhanced when waypoint tracking is implemented
        calculateEqualSplit(fareSplit.getTotalFare(), participants);
    }

    private void recalculateAfterRejection(FareSplit fareSplit, FareSplitParticipant rejectedParticipant) {
        if (fareSplit.getSplitType() == SplitType.EQUAL) {
            // Redistribute among remaining participants
            calculateSplitAmounts(fareSplit);
            fareSplitRepository.save(fareSplit);
        }
        // For CUSTOM split, the initiator's amount will need to cover the rejected participant's share
    }

    private void updateSplitStatus(FareSplit fareSplit) {
        long pendingCount = fareSplit.getParticipants().stream()
                .filter(p -> p.getStatus() == ParticipantStatus.PENDING)
                .count();

        if (pendingCount == 0) {
            long acceptedCount = fareSplit.getParticipants().stream()
                    .filter(p -> p.getStatus() == ParticipantStatus.ACCEPTED)
                    .count();

            if (acceptedCount > 0) {
                fareSplit.setStatus(FareSplitStatus.PROCESSING);
                fareSplitRepository.save(fareSplit);
            }
        }
    }

    private FareSplitParticipant findParticipant(FareSplit fareSplit, SplitAcceptRejectRequest request) {
        if (request.userId() != null) {
            return fareSplit.getParticipants().stream()
                    .filter(p -> request.userId().equals(p.getUserId()))
                    .findFirst()
                    .orElseThrow(() -> new FareSplitException("You are not a participant in this split"));
        } else if (request.paymentToken() != null) {
            return fareSplit.getParticipants().stream()
                    .filter(p -> request.paymentToken().equals(p.getPaymentToken()))
                    .findFirst()
                    .orElseThrow(() -> new FareSplitException("Invalid payment token"));
        }
        throw new FareSplitException("User ID or payment token required");
    }

    private FareSplitParticipant createParticipant(InitiateFareSplitRequest.ParticipantInfo info) {
        FareSplitParticipant participant = new FareSplitParticipant();
        participant.setUserId(info.userId());
        participant.setPhone(info.phone());
        participant.setName(info.name());
        participant.setAmount(info.customAmount());
        participant.setInvitedAt(LocalDateTime.now());

        // Generate payment token for non-app users
        if (info.userId() == null) {
            participant.setPaymentToken(UUID.randomUUID().toString());
        }

        return participant;
    }

    private boolean shouldSendReminder(FareSplitParticipant participant) {
        if (participant.getStatus() == ParticipantStatus.PAID ||
            participant.getStatus() == ParticipantStatus.REJECTED) {
            return false;
        }

        if (participant.getReminderCount() >= MAX_REMINDERS) {
            return false;
        }

        if (participant.getReminderSentAt() == null) {
            return true;
        }

        return participant.getReminderSentAt()
                .plusHours(REMINDER_INTERVAL_HOURS)
                .isBefore(LocalDateTime.now());
    }

    private String getUserPhone(Long userId) {
        // This would typically call user service to get phone number
        // For now, return a placeholder
        return "user-" + userId + "-phone";
    }

    // Notification methods - publish to Kafka for notification service to handle
    private void sendInviteNotifications(FareSplit fareSplit, Ride ride) {
        for (FareSplitParticipant participant : fareSplit.getParticipants()) {
            if (!participant.getUserId().equals(fareSplit.getCreatedBy())) {
                sendParticipantInvite(participant, fareSplit, ride);
            }
        }
    }

    private void sendParticipantInvite(FareSplitParticipant participant, FareSplit fareSplit, Ride ride) {
        FareSplitNotificationEvent event = new FareSplitNotificationEvent(
                "SPLIT_INVITE",
                participant.getUserId(),
                participant.getPhone(),
                participant.getPaymentToken(),
                fareSplit.getId(),
                fareSplit.getRideId(),
                participant.getAmount(),
                ride.getPickupAddress(),
                ride.getDropAddress()
        );
        kafkaTemplate.send("fare-split-notifications", event);
    }

    private void sendAcceptNotification(FareSplit fareSplit, FareSplitParticipant participant) {
        FareSplitNotificationEvent event = new FareSplitNotificationEvent(
                "SPLIT_ACCEPTED",
                fareSplit.getCreatedBy(),
                null,
                null,
                fareSplit.getId(),
                fareSplit.getRideId(),
                participant.getAmount(),
                participant.getName() != null ? participant.getName() : participant.getPhone(),
                null
        );
        kafkaTemplate.send("fare-split-notifications", event);
    }

    private void sendRejectNotification(FareSplit fareSplit, FareSplitParticipant participant) {
        FareSplitNotificationEvent event = new FareSplitNotificationEvent(
                "SPLIT_REJECTED",
                fareSplit.getCreatedBy(),
                null,
                null,
                fareSplit.getId(),
                fareSplit.getRideId(),
                participant.getAmount(),
                participant.getName() != null ? participant.getName() : participant.getPhone(),
                null
        );
        kafkaTemplate.send("fare-split-notifications", event);
    }

    private void sendReminderNotification(FareSplitParticipant participant, FareSplit fareSplit, Ride ride) {
        FareSplitNotificationEvent event = new FareSplitNotificationEvent(
                "SPLIT_REMINDER",
                participant.getUserId(),
                participant.getPhone(),
                participant.getPaymentToken(),
                fareSplit.getId(),
                fareSplit.getRideId(),
                participant.getAmount(),
                ride.getPickupAddress(),
                ride.getDropAddress()
        );
        kafkaTemplate.send("fare-split-notifications", event);
    }

    private void sendCompletionNotification(FareSplit fareSplit) {
        for (FareSplitParticipant participant : fareSplit.getParticipants()) {
            FareSplitNotificationEvent event = new FareSplitNotificationEvent(
                    "SPLIT_COMPLETED",
                    participant.getUserId(),
                    participant.getPhone(),
                    null,
                    fareSplit.getId(),
                    fareSplit.getRideId(),
                    participant.getAmount(),
                    null,
                    null
            );
            kafkaTemplate.send("fare-split-notifications", event);
        }
    }

    private FareSplitResponse mapToResponse(FareSplit fareSplit, Ride ride) {
        List<FareSplitResponse.ParticipantResponse> participantResponses = fareSplit.getParticipants().stream()
                .map(p -> new FareSplitResponse.ParticipantResponse(
                        p.getId(),
                        p.getUserId(),
                        p.getPhone(),
                        p.getName(),
                        p.getAmount(),
                        p.getStatus().name(),
                        p.getPaidAt()
                ))
                .toList();

        FareSplitResponse.RideInfo rideInfo = ride != null
                ? new FareSplitResponse.RideInfo(
                        ride.getPickupAddress(),
                        ride.getDropAddress(),
                        ride.getCompletedAt())
                : null;

        return new FareSplitResponse(
                fareSplit.getId(),
                fareSplit.getRideId(),
                fareSplit.getTotalFare(),
                fareSplit.getSplitType(),
                fareSplit.getStatus(),
                fareSplit.getCreatedBy(),
                fareSplit.getCreatedAt(),
                fareSplit.getExpiresAt(),
                participantResponses,
                rideInfo
        );
    }

    // Event record for Kafka notifications
    public record FareSplitNotificationEvent(
            String type,
            Long userId,
            String phone,
            String paymentToken,
            Long splitId,
            Long rideId,
            BigDecimal amount,
            String detail1,
            String detail2
    ) {}
}
