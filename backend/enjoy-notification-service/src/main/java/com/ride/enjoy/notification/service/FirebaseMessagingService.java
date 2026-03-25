package com.ride.enjoy.notification.service;

import com.google.firebase.messaging.*;
import com.ride.enjoy.notification.entity.DeviceToken;
import com.ride.enjoy.notification.repository.DeviceTokenRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class FirebaseMessagingService {

    private static final Logger log = LoggerFactory.getLogger(FirebaseMessagingService.class);

    private final FirebaseMessaging firebaseMessaging;
    private final DeviceTokenRepository deviceTokenRepository;

    public FirebaseMessagingService(@Autowired(required = false) FirebaseMessaging firebaseMessaging,
                                   DeviceTokenRepository deviceTokenRepository) {
        this.firebaseMessaging = firebaseMessaging;
        this.deviceTokenRepository = deviceTokenRepository;
        if (firebaseMessaging == null) {
            log.warn("FirebaseMessaging bean not available - push notifications will be disabled");
        }
    }

    @Async
    public CompletableFuture<Boolean> sendToUser(Long userId, String title, String body, Map<String, String> data) {
        if (firebaseMessaging == null) {
            log.warn("Firebase not initialized, skipping push notification");
            return CompletableFuture.completedFuture(false);
        }

        List<DeviceToken> tokens = deviceTokenRepository.findByUserIdAndActiveTrue(userId);
        if (tokens.isEmpty()) {
            log.debug("No active device tokens found for user {}", userId);
            return CompletableFuture.completedFuture(false);
        }

        List<String> tokenStrings = tokens.stream()
            .map(DeviceToken::getToken)
            .toList();

        return sendToTokens(tokenStrings, title, body, data);
    }

    @Async
    public CompletableFuture<Boolean> sendToToken(String token, String title, String body, Map<String, String> data) {
        if (firebaseMessaging == null) {
            log.warn("Firebase not initialized, skipping push notification");
            return CompletableFuture.completedFuture(false);
        }

        try {
            Message.Builder messageBuilder = Message.builder()
                .setToken(token)
                .setNotification(Notification.builder()
                    .setTitle(title)
                    .setBody(body)
                    .build())
                .setAndroidConfig(AndroidConfig.builder()
                    .setPriority(AndroidConfig.Priority.HIGH)
                    .setNotification(AndroidNotification.builder()
                        .setSound("default")
                        .setClickAction("FLUTTER_NOTIFICATION_CLICK")
                        .build())
                    .build())
                .setApnsConfig(ApnsConfig.builder()
                    .setAps(Aps.builder()
                        .setSound("default")
                        .setBadge(1)
                        .build())
                    .build());

            if (data != null && !data.isEmpty()) {
                messageBuilder.putAllData(data);
            }

            String response = firebaseMessaging.send(messageBuilder.build());
            log.debug("FCM message sent successfully: {}", response);
            return CompletableFuture.completedFuture(true);

        } catch (FirebaseMessagingException e) {
            handleFirebaseException(token, e);
            return CompletableFuture.completedFuture(false);
        }
    }

    @Async
    public CompletableFuture<Boolean> sendToTokens(List<String> tokens, String title, String body, Map<String, String> data) {
        if (firebaseMessaging == null) {
            log.warn("Firebase not initialized, skipping push notification");
            return CompletableFuture.completedFuture(false);
        }

        if (tokens.isEmpty()) {
            return CompletableFuture.completedFuture(false);
        }

        try {
            MulticastMessage.Builder messageBuilder = MulticastMessage.builder()
                .addAllTokens(tokens)
                .setNotification(Notification.builder()
                    .setTitle(title)
                    .setBody(body)
                    .build())
                .setAndroidConfig(AndroidConfig.builder()
                    .setPriority(AndroidConfig.Priority.HIGH)
                    .setNotification(AndroidNotification.builder()
                        .setSound("default")
                        .setClickAction("FLUTTER_NOTIFICATION_CLICK")
                        .build())
                    .build())
                .setApnsConfig(ApnsConfig.builder()
                    .setAps(Aps.builder()
                        .setSound("default")
                        .setBadge(1)
                        .build())
                    .build());

            if (data != null && !data.isEmpty()) {
                messageBuilder.putAllData(data);
            }

            BatchResponse response = firebaseMessaging.sendEachForMulticast(messageBuilder.build());
            log.info("FCM multicast: {} success, {} failure",
                response.getSuccessCount(), response.getFailureCount());

            // Handle failed tokens
            if (response.getFailureCount() > 0) {
                handleFailedTokens(tokens, response.getResponses());
            }

            return CompletableFuture.completedFuture(response.getSuccessCount() > 0);

        } catch (FirebaseMessagingException e) {
            log.error("Failed to send FCM multicast: {}", e.getMessage());
            return CompletableFuture.completedFuture(false);
        }
    }

    @Async
    public CompletableFuture<Integer> sendToAllDevices(String title, String body, Map<String, String> data) {
        if (firebaseMessaging == null) {
            log.warn("Firebase not initialized, skipping push notification");
            return CompletableFuture.completedFuture(0);
        }

        List<DeviceToken> allTokens = deviceTokenRepository.findAllActiveTokens();
        if (allTokens.isEmpty()) {
            log.debug("No active device tokens found for broadcast");
            return CompletableFuture.completedFuture(0);
        }

        List<String> tokenStrings = allTokens.stream()
            .map(DeviceToken::getToken)
            .toList();

        // Send in batches of 500 (FCM limit)
        int batchSize = 500;
        int successCount = 0;

        for (int i = 0; i < tokenStrings.size(); i += batchSize) {
            List<String> batch = tokenStrings.subList(i, Math.min(i + batchSize, tokenStrings.size()));
            try {
                CompletableFuture<Boolean> result = sendToTokens(batch, title, body, data);
                if (Boolean.TRUE.equals(result.get())) {
                    successCount += batch.size();
                }
            } catch (Exception e) {
                log.error("Failed to send batch: {}", e.getMessage());
            }
        }

        return CompletableFuture.completedFuture(successCount);
    }

    private void handleFirebaseException(String token, FirebaseMessagingException e) {
        MessagingErrorCode errorCode = e.getMessagingErrorCode();
        log.error("FCM error for token: {} - {}: {}", token, errorCode, e.getMessage());

        // Deactivate invalid tokens
        if (errorCode == MessagingErrorCode.UNREGISTERED ||
            errorCode == MessagingErrorCode.INVALID_ARGUMENT) {
            deactivateToken(token);
        }
    }

    @Transactional
    private void handleFailedTokens(List<String> tokens, List<SendResponse> responses) {
        List<String> tokensToDeactivate = new ArrayList<>();

        for (int i = 0; i < responses.size(); i++) {
            SendResponse response = responses.get(i);
            if (!response.isSuccessful() && response.getException() != null) {
                MessagingErrorCode errorCode = response.getException().getMessagingErrorCode();
                if (errorCode == MessagingErrorCode.UNREGISTERED ||
                    errorCode == MessagingErrorCode.INVALID_ARGUMENT) {
                    tokensToDeactivate.add(tokens.get(i));
                }
            }
        }

        for (String token : tokensToDeactivate) {
            deactivateToken(token);
        }
    }

    @Transactional
    private void deactivateToken(String token) {
        int updated = deviceTokenRepository.deactivateByToken(token);
        if (updated > 0) {
            log.info("Deactivated invalid FCM token: {}", token.substring(0, 20) + "...");
        }
    }
}
