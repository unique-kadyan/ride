package com.ride.enjoy.booking.service;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.*;
import com.ride.enjoy.booking.entity.SOSAlert.SOSStatus;
import com.ride.enjoy.booking.entity.SafetyIncident.IncidentStatus;
import com.ride.enjoy.booking.exception.RideNotFoundException;
import com.ride.enjoy.booking.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class SafetyService {

    private final TrustedContactRepository trustedContactRepository;
    private final SOSAlertRepository sosAlertRepository;
    private final TripShareRepository tripShareRepository;
    private final SafetyIncidentRepository incidentRepository;
    private final RideRepository rideRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    private static final int MAX_TRUSTED_CONTACTS = 5;
    private static final int DEFAULT_SHARE_EXPIRATION_HOURS = 24;

    public SafetyService(
            TrustedContactRepository trustedContactRepository,
            SOSAlertRepository sosAlertRepository,
            TripShareRepository tripShareRepository,
            SafetyIncidentRepository incidentRepository,
            RideRepository rideRepository,
            KafkaTemplate<String, Object> kafkaTemplate) {
        this.trustedContactRepository = trustedContactRepository;
        this.sosAlertRepository = sosAlertRepository;
        this.tripShareRepository = tripShareRepository;
        this.incidentRepository = incidentRepository;
        this.rideRepository = rideRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    // ==================== SOS ALERT METHODS ====================

    @Transactional
    public SOSResponse triggerSOS(SOSRequest request) {
        Ride ride = rideRepository.findById(request.rideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + request.rideId()));

        // Check if there's already an active SOS for this ride
        List<SOSStatus> activeStatuses = List.of(SOSStatus.ACTIVE, SOSStatus.RESPONDING);
        Optional<SOSAlert> existingAlert = sosAlertRepository.findByRideIdAndStatusIn(request.rideId(), activeStatuses);
        if (existingAlert.isPresent()) {
            return mapToSOSResponse(existingAlert.get());
        }

        SOSAlert alert = new SOSAlert();
        alert.setRideId(request.rideId());
        alert.setUserId(request.userId());
        alert.setDriverId(ride.getDriverId());
        alert.setLatitude(request.latitude());
        alert.setLongitude(request.longitude());
        alert.setAddress(request.address());
        alert.setStatus(SOSStatus.ACTIVE);

        SOSAlert savedAlert = sosAlertRepository.save(alert);

        // Notify trusted contacts
        if (request.notifyContacts()) {
            notifyTrustedContacts(savedAlert);
            savedAlert.setContactsNotified(true);
        }

        // Notify police (in production, this would integrate with emergency services API)
        if (request.notifyPolice()) {
            notifyAuthorities(savedAlert);
            savedAlert.setPoliceNotified(true);
        }

        sosAlertRepository.save(savedAlert);

        // Publish SOS event for real-time monitoring
        kafkaTemplate.send("safety-events", "sos.triggered", mapToSOSResponse(savedAlert));

        return mapToSOSResponse(savedAlert);
    }

    @Transactional
    public SOSResponse updateSOSStatus(Long alertId, SOSStatus newStatus, String notes, String resolvedBy) {
        SOSAlert alert = sosAlertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("SOS Alert not found: " + alertId));

        alert.setStatus(newStatus);

        if (newStatus == SOSStatus.RESPONDING && alert.getRespondedAt() == null) {
            alert.setRespondedAt(LocalDateTime.now());
        }

        if (newStatus == SOSStatus.RESOLVED || newStatus == SOSStatus.CANCELLED || newStatus == SOSStatus.FALSE_ALARM) {
            alert.setResolvedAt(LocalDateTime.now());
            alert.setResolvedBy(resolvedBy);
            alert.setResolutionNotes(notes);
        }

        if (notes != null) {
            String existingNotes = alert.getNotes() != null ? alert.getNotes() + "\n" : "";
            alert.setNotes(existingNotes + LocalDateTime.now() + ": " + notes);
        }

        SOSAlert savedAlert = sosAlertRepository.save(alert);

        kafkaTemplate.send("safety-events", "sos.status.updated", mapToSOSResponse(savedAlert));

        return mapToSOSResponse(savedAlert);
    }

    @Transactional
    public SOSResponse cancelSOS(Long alertId, Long userId) {
        SOSAlert alert = sosAlertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("SOS Alert not found: " + alertId));

        if (!alert.getUserId().equals(userId)) {
            throw new RuntimeException("Only the user who triggered SOS can cancel it");
        }

        if (alert.getStatus() != SOSStatus.ACTIVE) {
            throw new RuntimeException("Cannot cancel SOS in status: " + alert.getStatus());
        }

        return updateSOSStatus(alertId, SOSStatus.CANCELLED, "Cancelled by user", "USER:" + userId);
    }

    public List<SOSResponse> getActiveSOSAlerts() {
        return sosAlertRepository.findActiveAlerts()
                .stream()
                .map(this::mapToSOSResponse)
                .toList();
    }

    public List<SOSResponse> getSOSAlertsByUser(Long userId) {
        return sosAlertRepository.findByUserIdOrderByTriggeredAtDesc(userId)
                .stream()
                .map(this::mapToSOSResponse)
                .toList();
    }

    private void notifyTrustedContacts(SOSAlert alert) {
        List<TrustedContact> contacts = trustedContactRepository.findByUserIdAndNotifyOnSOSTrue(alert.getUserId());
        for (TrustedContact contact : contacts) {
            // In production, send SMS/push notification
            SOSNotificationEvent event = new SOSNotificationEvent(
                    alert.getId(),
                    contact.getPhone(),
                    contact.getName(),
                    alert.getLatitude(),
                    alert.getLongitude(),
                    "Your contact has triggered an emergency SOS alert"
            );
            kafkaTemplate.send("notification-events", "sos.contact.notify", event);
        }
    }

    private void notifyAuthorities(SOSAlert alert) {
        // In production, integrate with emergency services API
        AuthorityNotificationEvent event = new AuthorityNotificationEvent(
                alert.getId(),
                alert.getLatitude(),
                alert.getLongitude(),
                alert.getAddress(),
                alert.getUserId(),
                alert.getRideId()
        );
        kafkaTemplate.send("safety-events", "sos.authority.notify", event);
    }

    // ==================== TRIP SHARE METHODS ====================

    @Transactional
    public TripShareResponse shareTripWithContact(TripShareRequest request) {
        Ride ride = rideRepository.findById(request.rideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + request.rideId()));

        // Generate unique share token
        String shareToken = UUID.randomUUID().toString().replace("-", "").substring(0, 12);

        TripShare share = new TripShare();
        share.setRideId(request.rideId());
        share.setUserId(request.userId());
        share.setShareToken(shareToken);
        share.setContactPhone(request.contactPhone());
        share.setContactName(request.contactName());
        share.setContactEmail(request.contactEmail());

        int expirationHours = request.expirationHours() != null ? request.expirationHours() : DEFAULT_SHARE_EXPIRATION_HOURS;
        share.setExpiresAt(LocalDateTime.now().plusHours(expirationHours));

        TripShare savedShare = tripShareRepository.save(share);

        // Send notification to contact
        if (request.contactPhone() != null) {
            ShareNotificationEvent event = new ShareNotificationEvent(
                    savedShare.getId(),
                    request.contactPhone(),
                    request.contactName(),
                    getShareUrl(shareToken),
                    "Track my trip live"
            );
            kafkaTemplate.send("notification-events", "trip.share.notify", event);
        }

        return mapToTripShareResponse(savedShare);
    }

    @Transactional
    public TripShareResponse shareWithTrustedContacts(Long rideId, Long userId) {
        List<TrustedContact> contacts = trustedContactRepository.findByUserIdAndAutoShareTripsTrue(userId);
        TripShareResponse lastShare = null;

        for (TrustedContact contact : contacts) {
            TripShareRequest request = new TripShareRequest(
                    rideId,
                    userId,
                    contact.getPhone(),
                    contact.getName(),
                    contact.getEmail(),
                    DEFAULT_SHARE_EXPIRATION_HOURS
            );
            lastShare = shareTripWithContact(request);
        }

        return lastShare;
    }

    public SharedTripViewResponse getSharedTrip(String token) {
        TripShare share = tripShareRepository.findByShareToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired share link"));

        if (!share.isActive() || share.isExpired()) {
            throw new RuntimeException("This share link has expired");
        }

        Ride ride = rideRepository.findById(share.getRideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found"));

        // Increment view count
        share.incrementViewCount();
        tripShareRepository.save(share);

        // In production, fetch real driver details and current location
        return new SharedTripViewResponse(
                ride.getId(),
                ride.getStatus(),
                ride.getPickupAddress(),
                ride.getDropAddress(),
                ride.getPickupLatitude(), // Would be current location in production
                ride.getPickupLongitude(),
                "Driver Name", // Would be fetched from driver service
                "DL 01 AB 1234", // Would be fetched from driver service
                "Vehicle Model",
                4.8,
                15, // Estimated arrival
                share.getCreatedAt(),
                "User" // Would be fetched from user service
        );
    }

    @Transactional
    public void deactivateShare(Long shareId, Long userId) {
        TripShare share = tripShareRepository.findById(shareId)
                .orElseThrow(() -> new RuntimeException("Share not found"));

        if (!share.getUserId().equals(userId)) {
            throw new RuntimeException("Not authorized to deactivate this share");
        }

        share.setActive(false);
        tripShareRepository.save(share);
    }

    public List<TripShareResponse> getRideShares(Long rideId) {
        return tripShareRepository.findByRideId(rideId)
                .stream()
                .map(this::mapToTripShareResponse)
                .toList();
    }

    private String getShareUrl(String token) {
        return baseUrl + "/api/safety/trip/" + token;
    }

    // ==================== TRUSTED CONTACTS METHODS ====================

    @Transactional
    public TrustedContactResponse addTrustedContact(TrustedContactRequest request) {
        // Check max contacts limit
        long count = trustedContactRepository.countByUserId(request.userId());
        if (count >= MAX_TRUSTED_CONTACTS) {
            throw new RuntimeException("Maximum trusted contacts limit reached (" + MAX_TRUSTED_CONTACTS + ")");
        }

        // Check for duplicate phone
        if (trustedContactRepository.existsByUserIdAndPhone(request.userId(), request.phone())) {
            throw new RuntimeException("Contact with this phone number already exists");
        }

        TrustedContact contact = new TrustedContact();
        contact.setUserId(request.userId());
        contact.setName(request.name());
        contact.setPhone(request.phone());
        contact.setEmail(request.email());
        contact.setRelationship(request.relationship());
        contact.setAutoShareTrips(request.autoShareTrips());
        contact.setNotifyOnSOS(request.notifyOnSOS());

        TrustedContact savedContact = trustedContactRepository.save(contact);
        return mapToContactResponse(savedContact);
    }

    @Transactional
    public TrustedContactResponse updateTrustedContact(Long contactId, TrustedContactRequest request) {
        TrustedContact contact = trustedContactRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Contact not found: " + contactId));

        if (!contact.getUserId().equals(request.userId())) {
            throw new RuntimeException("Not authorized to update this contact");
        }

        contact.setName(request.name());
        contact.setPhone(request.phone());
        contact.setEmail(request.email());
        contact.setRelationship(request.relationship());
        contact.setAutoShareTrips(request.autoShareTrips());
        contact.setNotifyOnSOS(request.notifyOnSOS());

        TrustedContact savedContact = trustedContactRepository.save(contact);
        return mapToContactResponse(savedContact);
    }

    @Transactional
    public void deleteTrustedContact(Long contactId, Long userId) {
        TrustedContact contact = trustedContactRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Contact not found: " + contactId));

        if (!contact.getUserId().equals(userId)) {
            throw new RuntimeException("Not authorized to delete this contact");
        }

        trustedContactRepository.delete(contact);
    }

    public List<TrustedContactResponse> getUserTrustedContacts(Long userId) {
        return trustedContactRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToContactResponse)
                .toList();
    }

    // ==================== INCIDENT REPORT METHODS ====================

    @Transactional
    public IncidentResponse reportIncident(IncidentReportRequest request) {
        Ride ride = rideRepository.findById(request.rideId())
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + request.rideId()));

        SafetyIncident incident = new SafetyIncident();
        incident.setRideId(request.rideId());
        incident.setReporterId(request.reporterId());
        incident.setReporterType(request.reporterType());
        incident.setReportedUserId(request.reportedUserId());
        incident.setReportedDriverId(request.reportedDriverId());
        incident.setType(request.type());
        incident.setDescription(request.description());
        incident.setLatitude(request.latitude());
        incident.setLongitude(request.longitude());
        incident.setSeverity(request.severity() != null ? request.severity() : 1);

        SafetyIncident savedIncident = incidentRepository.save(incident);

        // Publish incident event for monitoring
        kafkaTemplate.send("safety-events", "incident.reported", mapToIncidentResponse(savedIncident));

        return mapToIncidentResponse(savedIncident);
    }

    @Transactional
    public IncidentResponse updateIncidentStatus(Long incidentId, IncidentStatus newStatus, String actionTaken, String reviewedBy) {
        SafetyIncident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new RuntimeException("Incident not found: " + incidentId));

        incident.setStatus(newStatus);

        if (newStatus == IncidentStatus.UNDER_REVIEW && incident.getReviewedAt() == null) {
            incident.setReviewedAt(LocalDateTime.now());
            incident.setReviewedBy(reviewedBy);
        }

        if (newStatus == IncidentStatus.RESOLVED || newStatus == IncidentStatus.DISMISSED) {
            incident.setResolvedAt(LocalDateTime.now());
            incident.setResolvedBy(reviewedBy);
        }

        if (actionTaken != null) {
            incident.setActionTaken(actionTaken);
        }

        SafetyIncident savedIncident = incidentRepository.save(incident);

        kafkaTemplate.send("safety-events", "incident.status.updated", mapToIncidentResponse(savedIncident));

        return mapToIncidentResponse(savedIncident);
    }

    public List<IncidentResponse> getOpenIncidents() {
        return incidentRepository.findOpenIncidentsByPriority()
                .stream()
                .map(this::mapToIncidentResponse)
                .toList();
    }

    public List<IncidentResponse> getIncidentsByReporter(Long reporterId) {
        return incidentRepository.findByReporterIdOrderByReportedAtDesc(reporterId)
                .stream()
                .map(this::mapToIncidentResponse)
                .toList();
    }

    public IncidentResponse getIncident(Long incidentId) {
        SafetyIncident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new RuntimeException("Incident not found: " + incidentId));
        return mapToIncidentResponse(incident);
    }

    // ==================== SAFETY STATISTICS ====================

    public SafetyStatsResponse getSafetyStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();
        LocalDateTime startOfWeek = now.minusDays(7);

        long activeSOSAlerts = sosAlertRepository.countByStatus(SOSStatus.ACTIVE) +
                               sosAlertRepository.countByStatus(SOSStatus.RESPONDING);
        long totalSOSToday = sosAlertRepository.countByTriggeredAtBetween(startOfDay, now);
        long totalSOSThisWeek = sosAlertRepository.countByTriggeredAtBetween(startOfWeek, now);

        long openIncidents = incidentRepository.countByStatus(IncidentStatus.REPORTED) +
                            incidentRepository.countByStatus(IncidentStatus.UNDER_REVIEW) +
                            incidentRepository.countByStatus(IncidentStatus.INVESTIGATING);
        long incidentsToday = incidentRepository.countByReportedAtBetween(startOfDay, now);
        long incidentsThisWeek = incidentRepository.countByReportedAtBetween(startOfWeek, now);

        // Get incidents by type
        Map<String, Long> incidentsByType = new HashMap<>();
        List<Object[]> typeStats = incidentRepository.getIncidentTypeStats(startOfWeek, now);
        for (Object[] stat : typeStats) {
            incidentsByType.put(stat[0].toString(), (Long) stat[1]);
        }

        // Calculate average response time for resolved SOS alerts
        double avgResponseTime = calculateAverageSOSResponseTime();

        return new SafetyStatsResponse(
                activeSOSAlerts,
                totalSOSToday,
                totalSOSThisWeek,
                openIncidents,
                incidentsToday,
                incidentsThisWeek,
                incidentsByType,
                avgResponseTime
        );
    }

    private double calculateAverageSOSResponseTime() {
        LocalDateTime weekAgo = LocalDateTime.now().minusDays(7);
        List<SOSAlert> resolvedAlerts = sosAlertRepository.findByTriggeredAtBetweenOrderByTriggeredAtDesc(
                weekAgo, LocalDateTime.now())
                .stream()
                .filter(a -> a.getRespondedAt() != null)
                .toList();

        if (resolvedAlerts.isEmpty()) {
            return 0;
        }

        double totalMinutes = resolvedAlerts.stream()
                .mapToLong(a -> ChronoUnit.MINUTES.between(a.getTriggeredAt(), a.getRespondedAt()))
                .sum();

        return totalMinutes / resolvedAlerts.size();
    }

    // ==================== MAPPING METHODS ====================

    private SOSResponse mapToSOSResponse(SOSAlert alert) {
        return new SOSResponse(
                alert.getId(),
                alert.getRideId(),
                alert.getUserId(),
                alert.getDriverId(),
                alert.getLatitude(),
                alert.getLongitude(),
                alert.getAddress(),
                alert.getStatus(),
                alert.getTriggeredAt(),
                alert.getRespondedAt(),
                alert.getResolvedAt(),
                alert.isPoliceNotified(),
                alert.isContactsNotified()
        );
    }

    private TripShareResponse mapToTripShareResponse(TripShare share) {
        return new TripShareResponse(
                share.getId(),
                share.getRideId(),
                share.getShareToken(),
                getShareUrl(share.getShareToken()),
                share.getContactPhone(),
                share.getContactName(),
                share.getCreatedAt(),
                share.getExpiresAt(),
                share.getViewCount(),
                share.isActive()
        );
    }

    private TrustedContactResponse mapToContactResponse(TrustedContact contact) {
        return new TrustedContactResponse(
                contact.getId(),
                contact.getUserId(),
                contact.getName(),
                contact.getPhone(),
                contact.getEmail(),
                contact.getRelationship(),
                contact.isAutoShareTrips(),
                contact.isNotifyOnSOS(),
                contact.getCreatedAt()
        );
    }

    private IncidentResponse mapToIncidentResponse(SafetyIncident incident) {
        return new IncidentResponse(
                incident.getId(),
                incident.getRideId(),
                incident.getReporterId(),
                incident.getReporterType(),
                incident.getReportedUserId(),
                incident.getReportedDriverId(),
                incident.getType(),
                incident.getDescription(),
                incident.getStatus(),
                incident.getLatitude(),
                incident.getLongitude(),
                incident.getReportedAt(),
                incident.getResolvedAt(),
                incident.getActionTaken(),
                incident.getSeverity()
        );
    }

    // Event records for Kafka
    public record SOSNotificationEvent(Long alertId, String phone, String name, Double lat, Double lng, String message) {}
    public record AuthorityNotificationEvent(Long alertId, Double lat, Double lng, String address, Long userId, Long rideId) {}
    public record ShareNotificationEvent(Long shareId, String phone, String name, String shareUrl, String message) {}
}
