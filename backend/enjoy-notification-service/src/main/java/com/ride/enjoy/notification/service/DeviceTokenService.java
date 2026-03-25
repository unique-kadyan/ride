package com.ride.enjoy.notification.service;

import com.ride.enjoy.notification.dto.RegisterDeviceRequest;
import com.ride.enjoy.notification.entity.DeviceToken;
import com.ride.enjoy.notification.repository.DeviceTokenRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class DeviceTokenService {

    private static final Logger log = LoggerFactory.getLogger(DeviceTokenService.class);

    private final DeviceTokenRepository deviceTokenRepository;

    public DeviceTokenService(DeviceTokenRepository deviceTokenRepository) {
        this.deviceTokenRepository = deviceTokenRepository;
    }

    @Transactional
    public DeviceToken registerDevice(RegisterDeviceRequest request) {
        // Check if token already exists
        Optional<DeviceToken> existingToken = deviceTokenRepository.findByToken(request.getToken());

        if (existingToken.isPresent()) {
            DeviceToken token = existingToken.get();
            // Update existing token
            if (!token.getUserId().equals(request.getUserId())) {
                // Token was registered by different user, update userId
                token.setUserId(request.getUserId());
            }
            token.setActive(true);
            token.setPlatform(request.getPlatform());
            token.setDeviceModel(request.getDeviceModel());
            token.setAppVersion(request.getAppVersion());
            token.setLastUsedAt(LocalDateTime.now());

            log.info("Updated device token for user {}", request.getUserId());
            return deviceTokenRepository.save(token);
        }

        // Create new token
        DeviceToken newToken = new DeviceToken();
        newToken.setUserId(request.getUserId());
        newToken.setToken(request.getToken());
        newToken.setPlatform(request.getPlatform());
        newToken.setDeviceModel(request.getDeviceModel());
        newToken.setAppVersion(request.getAppVersion());
        newToken.setActive(true);
        newToken.setLastUsedAt(LocalDateTime.now());

        log.info("Registered new device token for user {}", request.getUserId());
        return deviceTokenRepository.save(newToken);
    }

    @Transactional
    public void unregisterDevice(String token) {
        int deactivated = deviceTokenRepository.deactivateByToken(token);
        if (deactivated > 0) {
            log.info("Deactivated device token");
        }
    }

    @Transactional
    public void unregisterAllDevices(Long userId) {
        int deactivated = deviceTokenRepository.deactivateAllByUserId(userId);
        log.info("Deactivated {} device tokens for user {}", deactivated, userId);
    }

    public List<DeviceToken> getActiveTokens(Long userId) {
        return deviceTokenRepository.findByUserIdAndActiveTrue(userId);
    }

    public long countActiveTokens() {
        return deviceTokenRepository.countActiveTokens();
    }

    @Transactional
    public void updateLastUsed(Long tokenId) {
        deviceTokenRepository.updateLastUsedAt(tokenId, LocalDateTime.now());
    }
}
