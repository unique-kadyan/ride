package com.ride.enjoy.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.concurrent.CompletableFuture;

/**
 * SMS Service with placeholder implementations for Twilio and MSG91.
 * Replace with actual API calls in production.
 */
@Service
public class SmsService {

    private static final Logger log = LoggerFactory.getLogger(SmsService.class);

    @Value("${sms.provider:twilio}")
    private String smsProvider;

    @Value("${sms.twilio.account-sid:}")
    private String twilioAccountSid;

    @Value("${sms.twilio.auth-token:}")
    private String twilioAuthToken;

    @Value("${sms.twilio.from-number:}")
    private String twilioFromNumber;

    @Value("${sms.msg91.auth-key:}")
    private String msg91AuthKey;

    @Value("${sms.msg91.sender-id:ENJOYR}")
    private String msg91SenderId;

    @Value("${sms.msg91.route:4}")
    private String msg91Route;

    private final WebClient webClient;

    public SmsService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    @Async
    public CompletableFuture<Boolean> sendSms(String phoneNumber, String message) {
        if (!isConfigured()) {
            log.warn("SMS service not configured, skipping SMS to {}", phoneNumber);
            return CompletableFuture.completedFuture(false);
        }

        try {
            if ("twilio".equalsIgnoreCase(smsProvider)) {
                return sendViaTwilio(phoneNumber, message);
            } else if ("msg91".equalsIgnoreCase(smsProvider)) {
                return sendViaMsg91(phoneNumber, message);
            } else {
                log.warn("Unknown SMS provider: {}", smsProvider);
                return CompletableFuture.completedFuture(false);
            }
        } catch (Exception e) {
            log.error("Failed to send SMS to {}: {}", phoneNumber, e.getMessage());
            return CompletableFuture.completedFuture(false);
        }
    }

    private boolean isConfigured() {
        if ("twilio".equalsIgnoreCase(smsProvider)) {
            return !twilioAccountSid.isEmpty() && !twilioAuthToken.isEmpty() && !twilioFromNumber.isEmpty();
        } else if ("msg91".equalsIgnoreCase(smsProvider)) {
            return !msg91AuthKey.isEmpty();
        }
        return false;
    }

    private CompletableFuture<Boolean> sendViaTwilio(String phoneNumber, String message) {
        // Placeholder for Twilio integration
        // In production, use Twilio SDK or REST API:
        //
        // String url = "https://api.twilio.com/2010-04-01/Accounts/" + twilioAccountSid + "/Messages.json";
        // HttpHeaders headers = new HttpHeaders();
        // headers.setBasicAuth(twilioAccountSid, twilioAuthToken);
        // headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        //
        // MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        // body.add("To", phoneNumber);
        // body.add("From", twilioFromNumber);
        // body.add("Body", message);
        //
        // HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(body, headers);
        // restTemplate.postForEntity(url, request, String.class);

        log.info("[TWILIO PLACEHOLDER] Sending SMS to {}: {}", phoneNumber, message);
        return CompletableFuture.completedFuture(true);
    }

    private CompletableFuture<Boolean> sendViaMsg91(String phoneNumber, String message) {
        // Placeholder for MSG91 integration
        // In production, use MSG91 REST API:
        //
        // String url = "https://api.msg91.com/api/v5/flow/";
        // HttpHeaders headers = new HttpHeaders();
        // headers.set("authkey", msg91AuthKey);
        // headers.setContentType(MediaType.APPLICATION_JSON);
        //
        // Map<String, Object> body = new HashMap<>();
        // body.put("flow_id", "your_flow_id");
        // body.put("sender", msg91SenderId);
        // body.put("mobiles", phoneNumber);
        // body.put("message", message);
        //
        // HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        // restTemplate.postForEntity(url, request, String.class);

        log.info("[MSG91 PLACEHOLDER] Sending SMS to {}: {}", phoneNumber, message);
        return CompletableFuture.completedFuture(true);
    }

    @Async
    public CompletableFuture<Boolean> sendOtp(String phoneNumber, String otp) {
        String message = String.format("Your Enjoy Ride OTP is: %s. Valid for 5 minutes.", otp);
        return sendSms(phoneNumber, message);
    }

    @Async
    public CompletableFuture<Boolean> sendRideNotification(String phoneNumber, String driverName, String vehicleNumber) {
        String message = String.format(
            "Your Enjoy Ride driver %s (Vehicle: %s) is on the way! Track in app.",
            driverName, vehicleNumber
        );
        return sendSms(phoneNumber, message);
    }
}
