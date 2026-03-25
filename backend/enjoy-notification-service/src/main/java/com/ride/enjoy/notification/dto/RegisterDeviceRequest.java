package com.ride.enjoy.notification.dto;

import com.ride.enjoy.notification.enums.Platform;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RegisterDeviceRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotBlank(message = "FCM token is required")
    private String token;

    @NotNull(message = "Platform is required")
    private Platform platform;

    private String deviceModel;
    private String appVersion;

    // Getters and Setters
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public Platform getPlatform() { return platform; }
    public void setPlatform(Platform platform) { this.platform = platform; }

    public String getDeviceModel() { return deviceModel; }
    public void setDeviceModel(String deviceModel) { this.deviceModel = deviceModel; }

    public String getAppVersion() { return appVersion; }
    public void setAppVersion(String appVersion) { this.appVersion = appVersion; }
}
