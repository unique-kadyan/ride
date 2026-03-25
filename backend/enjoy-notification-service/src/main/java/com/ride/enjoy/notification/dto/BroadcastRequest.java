package com.ride.enjoy.notification.dto;

import com.ride.enjoy.notification.enums.NotificationType;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;

public class BroadcastRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Body is required")
    private String body;

    private NotificationType type = NotificationType.BROADCAST;

    private Map<String, String> data;

    private List<Long> userIds; // If empty, send to all users

    private String targetAudience; // "all", "users", "drivers"

    private boolean sendPush = true;
    private boolean sendSms = false;
    private boolean sendEmail = false;

    // Getters and Setters
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getBody() { return body; }
    public void setBody(String body) { this.body = body; }

    public NotificationType getType() { return type; }
    public void setType(NotificationType type) { this.type = type; }

    public Map<String, String> getData() { return data; }
    public void setData(Map<String, String> data) { this.data = data; }

    public List<Long> getUserIds() { return userIds; }
    public void setUserIds(List<Long> userIds) { this.userIds = userIds; }

    public String getTargetAudience() { return targetAudience; }
    public void setTargetAudience(String targetAudience) { this.targetAudience = targetAudience; }

    public boolean isSendPush() { return sendPush; }
    public void setSendPush(boolean sendPush) { this.sendPush = sendPush; }

    public boolean isSendSms() { return sendSms; }
    public void setSendSms(boolean sendSms) { this.sendSms = sendSms; }

    public boolean isSendEmail() { return sendEmail; }
    public void setSendEmail(boolean sendEmail) { this.sendEmail = sendEmail; }
}
