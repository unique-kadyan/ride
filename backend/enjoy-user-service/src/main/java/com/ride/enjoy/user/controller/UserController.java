package com.ride.enjoy.user.controller;

import com.ride.enjoy.common.enums.KycStatus;
import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserProfileResponse> getProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(userService.getProfile(userId));
    }

    @GetMapping("/phone/{phone}")
    public ResponseEntity<UserProfileResponse> getProfileByPhone(@PathVariable String phone) {
        return ResponseEntity.ok(userService.getProfileByPhone(phone));
    }

    @PutMapping("/phone/{phone}")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @PathVariable String phone,
            @Valid @RequestBody UserProfileRequest request) {
        return ResponseEntity.ok(userService.createOrUpdateProfile(phone, request));
    }

    @PatchMapping("/{userId}/kyc")
    public ResponseEntity<UserProfileResponse> updateKycStatus(
            @PathVariable Long userId,
            @RequestParam KycStatus status) {
        return ResponseEntity.ok(userService.updateKycStatus(userId, status));
    }

    @PostMapping("/{userId}/rating")
    public ResponseEntity<Void> updateRating(
            @PathVariable Long userId,
            @RequestParam Double rating) {
        userService.updateRating(userId, rating);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{userId}/addresses")
    public ResponseEntity<List<SavedAddressResponse>> getSavedAddresses(@PathVariable Long userId) {
        return ResponseEntity.ok(userService.getSavedAddresses(userId));
    }

    @PostMapping("/{userId}/addresses")
    public ResponseEntity<SavedAddressResponse> addSavedAddress(
            @PathVariable Long userId,
            @Valid @RequestBody SavedAddressRequest request) {
        return ResponseEntity.ok(userService.addSavedAddress(userId, request));
    }

    @DeleteMapping("/{userId}/addresses/{addressId}")
    public ResponseEntity<Void> deleteSavedAddress(
            @PathVariable Long userId,
            @PathVariable Long addressId) {
        userService.deleteSavedAddress(userId, addressId);
        return ResponseEntity.noContent().build();
    }
}
