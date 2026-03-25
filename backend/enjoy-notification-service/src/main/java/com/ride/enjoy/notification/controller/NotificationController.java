package com.ride.enjoy.notification.controller;

import com.ride.enjoy.notification.dto.*;
import com.ride.enjoy.notification.service.DeviceTokenService;
import com.ride.enjoy.notification.service.NotificationService;
import com.ride.enjoy.notification.service.TemplateService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final DeviceTokenService deviceTokenService;
    private final TemplateService templateService;

    public NotificationController(NotificationService notificationService,
                                 DeviceTokenService deviceTokenService,
                                 TemplateService templateService) {
        this.notificationService = notificationService;
        this.deviceTokenService = deviceTokenService;
        this.templateService = templateService;
    }

    /**
     * Send a notification to a specific user
     */
    @PostMapping("/send")
    public ResponseEntity<NotificationResponse> sendNotification(
            @Valid @RequestBody SendNotificationRequest request) {
        NotificationResponse response = notificationService.sendNotification(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Send a broadcast notification to multiple users
     */
    @PostMapping("/broadcast")
    public ResponseEntity<Map<String, Object>> sendBroadcast(
            @Valid @RequestBody BroadcastRequest request) {
        notificationService.sendBroadcast(request);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Broadcast notification queued");
        return ResponseEntity.ok(response);
    }

    /**
     * Get notifications for a user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<NotificationResponse>> getUserNotifications(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<NotificationResponse> notifications = notificationService.getUserNotifications(userId, page, size);
        return ResponseEntity.ok(notifications);
    }

    /**
     * Get unread notifications for a user
     */
    @GetMapping("/user/{userId}/unread")
    public ResponseEntity<List<NotificationResponse>> getUnreadNotifications(
            @PathVariable Long userId) {
        List<NotificationResponse> notifications = notificationService.getUnreadNotifications(userId);
        return ResponseEntity.ok(notifications);
    }

    /**
     * Get unread count for a user
     */
    @GetMapping("/user/{userId}/unread/count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(@PathVariable Long userId) {
        long count = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }

    /**
     * Mark a notification as read
     */
    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(@PathVariable Long id) {
        NotificationResponse response = notificationService.markAsRead(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Mark all notifications as read for a user
     */
    @PatchMapping("/user/{userId}/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsRead(@PathVariable Long userId) {
        int count = notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "markedAsRead", count
        ));
    }

    /**
     * Register a device for push notifications
     */
    @PostMapping("/register-device")
    public ResponseEntity<Map<String, Object>> registerDevice(
            @Valid @RequestBody RegisterDeviceRequest request) {
        deviceTokenService.registerDevice(request);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Device registered successfully"
        ));
    }

    /**
     * Unregister a device
     */
    @DeleteMapping("/unregister-device")
    public ResponseEntity<Map<String, Object>> unregisterDevice(@RequestParam String token) {
        deviceTokenService.unregisterDevice(token);
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Device unregistered successfully"
        ));
    }

    /**
     * Create or update a notification template
     */
    @PostMapping("/templates")
    public ResponseEntity<Map<String, Object>> saveTemplate(
            @Valid @RequestBody TemplateRequest request) {
        templateService.createOrUpdateTemplate(
            request.getType(),
            request.getTitleTemplate(),
            request.getBodyTemplate(),
            request.isPushEnabled(),
            request.isSmsEnabled(),
            request.isEmailEnabled()
        );
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Template saved successfully"
        ));
    }

    /**
     * Get all notification templates
     */
    @GetMapping("/templates")
    public ResponseEntity<List<com.ride.enjoy.notification.entity.NotificationTemplate>> getTemplates() {
        return ResponseEntity.ok(
            templateService.getTemplate(com.ride.enjoy.notification.enums.NotificationType.BROADCAST) != null
                ? List.of() // Return all templates from repository in actual implementation
                : List.of()
        );
    }
}
