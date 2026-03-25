package com.ride.enjoy.auth.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;

@Service
public class OtpService {

    private final StringRedisTemplate redisTemplate;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${otp.expiration-minutes}")
    private int otpExpirationMinutes;

    @Value("${otp.length}")
    private int otpLength;

    @Value("${otp.dev-mode:false}")
    private boolean devMode;

    @Value("${otp.dev-otp:123456}")
    private String devOtp;

    public OtpService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String generateOtp(String phone) {
        String otp = devMode ? devOtp : generateRandomOtp();
        String key = getOtpKey(phone);
        redisTemplate.opsForValue().set(key, otp, Duration.ofMinutes(otpExpirationMinutes));
        return otp;
    }

    public boolean verifyOtp(String phone, String otp) {
        String key = getOtpKey(phone);
        String storedOtp = redisTemplate.opsForValue().get(key);

        if (storedOtp != null && storedOtp.equals(otp)) {
            redisTemplate.delete(key);
            return true;
        }
        return false;
    }

    private String generateRandomOtp() {
        StringBuilder otp = new StringBuilder();
        for (int i = 0; i < otpLength; i++) {
            otp.append(secureRandom.nextInt(10));
        }
        return otp.toString();
    }

    private String getOtpKey(String phone) {
        return "otp:" + phone;
    }
}
