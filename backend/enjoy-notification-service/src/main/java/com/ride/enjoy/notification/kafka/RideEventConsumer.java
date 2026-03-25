package com.ride.enjoy.notification.kafka;

import com.ride.enjoy.notification.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Kafka consumer for ride-related events to trigger notifications.
 */
@Component
public class RideEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(RideEventConsumer.class);

    private final NotificationService notificationService;

    public RideEventConsumer(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @KafkaListener(topics = "ride-events", groupId = "notification-service")
    public void handleRideEvent(Map<String, Object> event) {
        String eventType = (String) event.get("eventType");
        log.info("Received ride event: {}", eventType);

        try {
            switch (eventType) {
                case "DRIVER_ASSIGNED" -> handleDriverAssigned(event);
                case "DRIVER_ARRIVED" -> handleDriverArrived(event);
                case "RIDE_STARTED" -> handleRideStarted(event);
                case "RIDE_COMPLETED" -> handleRideCompleted(event);
                case "RIDE_CANCELLED_BY_DRIVER" -> handleRideCancelledByDriver(event);
                case "RIDE_CANCELLED_BY_USER" -> handleRideCancelledByUser(event);
                default -> log.debug("Unhandled ride event type: {}", eventType);
            }
        } catch (Exception e) {
            log.error("Failed to process ride event {}: {}", eventType, e.getMessage());
        }
    }

    @KafkaListener(topics = "ride-requests", groupId = "notification-service")
    public void handleRideRequest(Map<String, Object> event) {
        String eventType = (String) event.get("eventType");
        log.info("Received ride request event: {}", eventType);

        try {
            if ("NEW_RIDE_REQUEST".equals(eventType)) {
                handleNewRideRequest(event);
            }
        } catch (Exception e) {
            log.error("Failed to process ride request event: {}", e.getMessage());
        }
    }

    private void handleDriverAssigned(Map<String, Object> event) {
        Long userId = getLong(event, "userId");
        String driverName = getString(event, "driverName", "Driver");
        String vehicleNumber = getString(event, "vehicleNumber", "N/A");
        Long rideId = getLong(event, "rideId");

        log.info("Notifying user {} about driver assignment for ride {}", userId, rideId);
        notificationService.notifyDriverAssigned(userId, driverName, vehicleNumber);
    }

    private void handleDriverArrived(Map<String, Object> event) {
        Long userId = getLong(event, "userId");
        String otp = getString(event, "otp", "");
        Long rideId = getLong(event, "rideId");

        log.info("Notifying user {} about driver arrival for ride {}", userId, rideId);
        notificationService.notifyDriverArrived(userId, otp);
    }

    private void handleRideStarted(Map<String, Object> event) {
        Long userId = getLong(event, "userId");
        Long rideId = getLong(event, "rideId");

        log.info("Ride {} started for user {}", rideId, userId);
        // Optionally send a ride started notification
    }

    private void handleRideCompleted(Map<String, Object> event) {
        Long userId = getLong(event, "userId");
        Long driverId = getLong(event, "driverId");
        String fare = getString(event, "fare", "0");
        Long rideId = getLong(event, "rideId");

        log.info("Notifying user {} and driver {} about ride {} completion", userId, driverId, rideId);

        // Notify user
        notificationService.notifyRideCompleted(userId, fare);

        // Notify driver about payment
        if (driverId != null) {
            notificationService.notifyRideCompleted(driverId, fare);
        }
    }

    private void handleRideCancelledByDriver(Map<String, Object> event) {
        Long userId = getLong(event, "userId");
        Long rideId = getLong(event, "rideId");
        String reason = getString(event, "reason", "Driver cancelled the ride");

        log.info("Notifying user {} about ride {} cancellation by driver", userId, rideId);

        var request = new com.ride.enjoy.notification.dto.SendNotificationRequest();
        request.setUserId(userId);
        request.setType(com.ride.enjoy.notification.enums.NotificationType.RIDE_CANCELLED_BY_DRIVER);
        request.setData(Map.of("rideId", String.valueOf(rideId), "reason", reason));
        request.setSendPush(true);
        notificationService.sendNotification(request);
    }

    private void handleRideCancelledByUser(Map<String, Object> event) {
        Long driverId = getLong(event, "driverId");
        Long rideId = getLong(event, "rideId");

        if (driverId != null) {
            log.info("Notifying driver {} about ride {} cancellation by user", driverId, rideId);

            var request = new com.ride.enjoy.notification.dto.SendNotificationRequest();
            request.setUserId(driverId);
            request.setType(com.ride.enjoy.notification.enums.NotificationType.RIDE_CANCELLED_BY_USER);
            request.setData(Map.of("rideId", String.valueOf(rideId)));
            request.setSendPush(true);
            notificationService.sendNotification(request);
        }
    }

    private void handleNewRideRequest(Map<String, Object> event) {
        Long driverId = getLong(event, "driverId");
        if (driverId == null) {
            return;
        }

        String pickupAddress = getString(event, "pickupAddress", "Pickup location");
        String dropAddress = getString(event, "dropAddress", "Drop location");
        String fare = getString(event, "estimatedFare", "0");
        Long rideId = getLong(event, "rideId");

        log.info("Notifying driver {} about new ride request {}", driverId, rideId);
        notificationService.notifyNewRideRequest(driverId, pickupAddress, dropAddress, fare);
    }

    // Helper methods
    private Long getLong(Map<String, Object> event, String key) {
        Object value = event.get(key);
        if (value == null) return null;
        if (value instanceof Long) return (Long) value;
        if (value instanceof Integer) return ((Integer) value).longValue();
        if (value instanceof String) return Long.parseLong((String) value);
        return null;
    }

    private String getString(Map<String, Object> event, String key, String defaultValue) {
        Object value = event.get(key);
        return value != null ? value.toString() : defaultValue;
    }
}
