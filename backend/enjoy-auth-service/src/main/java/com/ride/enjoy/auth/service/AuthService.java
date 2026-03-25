package com.ride.enjoy.auth.service;

import com.ride.enjoy.auth.dto.AuthResponse;
import com.ride.enjoy.auth.dto.OtpRequest;
import com.ride.enjoy.auth.dto.OtpVerifyRequest;
import com.ride.enjoy.auth.entity.AuthUser;
import com.ride.enjoy.auth.repository.AuthUserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final AuthUserRepository authUserRepository;
    private final OtpService otpService;
    private final JwtService jwtService;

    public AuthService(AuthUserRepository authUserRepository, OtpService otpService, JwtService jwtService) {
        this.authUserRepository = authUserRepository;
        this.otpService = otpService;
        this.jwtService = jwtService;
    }

    public String sendOtp(OtpRequest request) {
        String otp = otpService.generateOtp(request.phone());

        // TODO: Integrate with SMS provider (Twilio, MSG91, etc.)
        // For development, we'll log the OTP
        System.out.println("OTP for " + request.phone() + ": " + otp);

        return "OTP sent successfully";
    }

    public AuthResponse verifyOtp(OtpVerifyRequest request) {
        if (!otpService.verifyOtp(request.phone(), request.otp())) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        boolean isNewUser = !authUserRepository.existsByPhone(request.phone());

        AuthUser user = authUserRepository.findByPhone(request.phone())
                .orElseGet(() -> {
                    AuthUser newUser = new AuthUser();
                    newUser.setPhone(request.phone());
                    newUser.setUserType(AuthUser.UserType.USER);
                    return newUser;
                });

        user.setDeviceId(request.deviceId());
        user.setFcmToken(request.fcmToken());
        user.setLastLoginAt(LocalDateTime.now());

        authUserRepository.save(user);

        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        return new AuthResponse(
                accessToken,
                refreshToken,
                user.getId(),
                user.getPhone(),
                user.getName(),
                user.getUserType().name(),
                isNewUser
        );
    }

    public AuthResponse refreshToken(String refreshToken) {
        if (!jwtService.isTokenValid(refreshToken)) {
            throw new RuntimeException("Invalid refresh token");
        }

        String userId = jwtService.extractUserId(refreshToken);
        AuthUser user = authUserRepository.findById(Long.parseLong(userId))
                .orElseThrow(() -> new RuntimeException("User not found"));

        String newAccessToken = jwtService.generateAccessToken(user);
        String newRefreshToken = jwtService.generateRefreshToken(user);

        return new AuthResponse(
                newAccessToken,
                newRefreshToken,
                user.getId(),
                user.getPhone(),
                user.getName(),
                user.getUserType().name(),
                false
        );
    }
}
