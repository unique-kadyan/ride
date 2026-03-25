package com.ride.enjoy.notification.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ride.enjoy.notification.dto.BroadcastRequest;
import com.ride.enjoy.notification.dto.NotificationResponse;
import com.ride.enjoy.notification.dto.SendNotificationRequest;
import com.ride.enjoy.notification.entity.DeviceToken;
import com.ride.enjoy.notification.entity.Notification;
import com.ride.enjoy.notification.entity.NotificationTemplate;
import com.ride.enjoy.notification.enums.NotificationType;
import com.ride.enjoy.notification.repository.DeviceTokenRepository;
import com.ride.enjoy.notification.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final DeviceTokenRepository deviceTokenRepository;
    private final FirebaseMessagingService firebaseService;
    private final SmsService smsService;
    private final EmailService emailService;
    private final TemplateService templateService;
    private final ObjectMapper objectMapper;

    public NotificationService(NotificationRepository notificationRepository,
                              DeviceTokenRepository deviceTokenRepository,
                              FirebaseMessagingService firebaseService,
                              SmsService smsService,
                              EmailService emailService,
                              TemplateService templateService,
                              ObjectMapper objectMapper) {
        this.notificationRepository = notificationRepository;
        this.deviceTokenRepository = deviceTokenRepository;
        this.firebaseService = firebaseService;
        this.smsService = smsService;
        this.emailService = emailService;
        this.templateService = templateService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public NotificationResponse sendNotification(SendNotificationRequest request) {
        // Get template
        NotificationTemplate template = templateService.getTemplate(request.getType());

        // Render title and body
        String title = request.getTitle() != null ? request.getTitle() :
            templateService.renderTitle(request.getType(), request.getData());
        String body = request.getBody() != null ? request.getBody() :
            templateService.renderBody(request.getType(), request.getData());

        // Create notification record
        Notification notification = new Notification();
        notification.setUserId(request.getUserId());
        notification.setType(request.getType());
        notification.setTitle(title);
        notification.setBody(body);
        notification.setData(serializeData(request.getData()));

        // Save notification
        notification = notificationRepository.save(notification);

        // Send via appropriate channels
        final Long notificationId = notification.getId();

        if (request.isSendPush() && template.isPushEnabled()) {
            firebaseService.sendToUser(request.getUserId(), title, body, request.getData())
                .thenAccept(success -> updatePushStatus(notificationId, success));
        }

        // SMS and Email would require user's phone/email which we'd fetch from user-service
        // For now, we just log the intent
        if (request.isSendSms() && template.isSmsEnabled()) {
            log.info("SMS notification would be sent for notification {}", notificationId);
            // smsService.sendSms(userPhone, body);
        }

        if (request.isSendEmail() && template.isEmailEnabled()) {
            log.info("Email notification would be sent for notification {}", notificationId);
            // emailService.sendSimpleEmail(userEmail, title, body);
        }

        return new NotificationResponse(notification);
    }

    @Async
    @Transactional
    public CompletableFuture<Integer> sendBroadcast(BroadcastRequest request) {
        log.info("Starting broadcast notification: {}", request.getTitle());

        List<DeviceToken> tokens;
        if (request.getUserIds() != null && !request.getUserIds().isEmpty()) {
            // Send to specific users
            tokens = request.getUserIds().stream()
                .flatMap(userId -> deviceTokenRepository.findByUserIdAndActiveTrue(userId).stream())
                .toList();
        } else {
            // Send to all
            tokens = deviceTokenRepository.findAllActiveTokens();
        }

        if (tokens.isEmpty()) {
            log.warn("No active device tokens found for broadcast");
            return CompletableFuture.completedFuture(0);
        }

        // Create notification records for each user
        List<Long> uniqueUserIds = tokens.stream()
            .map(DeviceToken::getUserId)
            .distinct()
            .toList();

        for (Long userId : uniqueUserIds) {
            Notification notification = new Notification();
            notification.setUserId(userId);
            notification.setType(request.getType());
            notification.setTitle(request.getTitle());
            notification.setBody(request.getBody());
            notification.setData(serializeData(request.getData()));
            notificationRepository.save(notification);
        }

        // Send push notifications
        List<String> tokenStrings = tokens.stream()
            .map(DeviceToken::getToken)
            .toList();

        return firebaseService.sendToTokens(tokenStrings, request.getTitle(), request.getBody(), request.getData())
            .thenApply(success -> {
                log.info("Broadcast completed. Sent to {} devices", tokenStrings.size());
                return success ? tokenStrings.size() : 0;
            });
    }

    public Page<NotificationResponse> getUserNotifications(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
            .map(NotificationResponse::new);
    }

    public List<NotificationResponse> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId)
            .stream()
            .map(NotificationResponse::new)
            .toList();
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countUnreadByUserId(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found: " + notificationId));

        notification.setRead(true);
        notification.setReadAt(LocalDateTime.now());
        notification = notificationRepository.save(notification);

        return new NotificationResponse(notification);
    }

    @Transactional
    public int markAllAsRead(Long userId) {
        return notificationRepository.markAllAsReadByUserId(userId, LocalDateTime.now());
    }

    @Transactional
    private void updatePushStatus(Long notificationId, boolean success) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            notification.setPushSent(success);
            notificationRepository.save(notification);
        });
    }

    private String serializeData(Map<String, String> data) {
        if (data == null || data.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(data);
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize notification data: {}", e.getMessage());
            return null;
        }
    }

    // Convenience methods for common notification types
    public void notifyDriverAssigned(Long userId, String driverName, String vehicleNumber) {
        SendNotificationRequest request = new SendNotificationRequest();
        request.setUserId(userId);
        request.setType(NotificationType.DRIVER_ASSIGNED);
        request.setData(Map.of(
            "driverName", driverName,
            "vehicleNumber", vehicleNumber
        ));
        request.setSendPush(true);
        sendNotification(request);
    }

    public void notifyDriverArrived(Long userId, String otp) {
        SendNotificationRequest request = new SendNotificationRequest();
        request.setUserId(userId);
        request.setType(NotificationType.DRIVER_ARRIVED);
        request.setData(Map.of("otp", otp));
        request.setSendPush(true);
        sendNotification(request);
    }

    public void notifyRideCompleted(Long userId, String fare) {
        SendNotificationRequest request = new SendNotificationRequest();
        request.setUserId(userId);
        request.setType(NotificationType.RIDE_COMPLETED);
        request.setData(Map.of("fare", fare));
        request.setSendPush(true);
        sendNotification(request);
    }

    public void notifyNewRideRequest(Long driverId, String pickupAddress, String dropAddress, String fare) {
        SendNotificationRequest request = new SendNotificationRequest();
        request.setUserId(driverId);
        request.setType(NotificationType.NEW_RIDE_REQUEST);
        request.setData(Map.of(
            "pickupAddress", pickupAddress,
            "dropAddress", dropAddress,
            "fare", fare
        ));
        request.setSendPush(true);
        sendNotification(request);
    }
}
