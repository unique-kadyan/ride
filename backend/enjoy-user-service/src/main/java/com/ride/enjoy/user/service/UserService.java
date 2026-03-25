package com.ride.enjoy.user.service;

import com.ride.enjoy.common.enums.KycStatus;
import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.entity.SavedAddress;
import com.ride.enjoy.user.entity.User;
import com.ride.enjoy.user.exception.UserNotFoundException;
import com.ride.enjoy.user.repository.SavedAddressRepository;
import com.ride.enjoy.user.repository.UserRepository;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final SavedAddressRepository savedAddressRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public UserService(UserRepository userRepository,
                       SavedAddressRepository savedAddressRepository,
                       KafkaTemplate<String, Object> kafkaTemplate) {
        this.userRepository = userRepository;
        this.savedAddressRepository = savedAddressRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    public UserProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));
        return mapToResponse(user);
    }

    public UserProfileResponse getProfileByPhone(String phone) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new UserNotFoundException("User not found with phone: " + phone));
        return mapToResponse(user);
    }

    @Transactional
    public UserProfileResponse createOrUpdateProfile(String phone, UserProfileRequest request) {
        User user = userRepository.findByPhone(phone)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setPhone(phone);
                    return newUser;
                });

        if (request.name() != null) {
            user.setName(request.name());
        }
        if (request.email() != null) {
            user.setEmail(request.email());
        }
        if (request.profileImageUrl() != null) {
            user.setProfileImageUrl(request.profileImageUrl());
        }
        if (request.emergencyContactName() != null) {
            user.setEmergencyContactName(request.emergencyContactName());
        }
        if (request.emergencyContactPhone() != null) {
            user.setEmergencyContactPhone(request.emergencyContactPhone());
        }

        User savedUser = userRepository.save(user);

        kafkaTemplate.send("user-events", "user.updated", mapToResponse(savedUser));

        return mapToResponse(savedUser);
    }

    @Transactional
    public UserProfileResponse updateKycStatus(Long userId, KycStatus kycStatus) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));

        user.setKycStatus(kycStatus);
        User savedUser = userRepository.save(user);

        kafkaTemplate.send("user-events", "user.kyc.updated", mapToResponse(savedUser));

        return mapToResponse(savedUser);
    }

    @Transactional
    public void updateRating(Long userId, Double newRating) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));

        Double currentRating = user.getRating();
        Integer totalRides = user.getTotalRides();

        Double updatedRating = ((currentRating * totalRides) + newRating) / (totalRides + 1);
        user.setRating(Math.round(updatedRating * 10.0) / 10.0);
        user.setTotalRides(totalRides + 1);

        userRepository.save(user);
    }

    public List<SavedAddressResponse> getSavedAddresses(Long userId) {
        return savedAddressRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToAddressResponse)
                .toList();
    }

    @Transactional
    public SavedAddressResponse addSavedAddress(Long userId, SavedAddressRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));

        SavedAddress address = new SavedAddress();
        address.setUser(user);
        address.setLabel(request.label());
        address.setAddress(request.address());
        address.setLatitude(request.latitude());
        address.setLongitude(request.longitude());
        address.setDefault(request.isDefault());

        SavedAddress saved = savedAddressRepository.save(address);
        return mapToAddressResponse(saved);
    }

    @Transactional
    public void deleteSavedAddress(Long userId, Long addressId) {
        savedAddressRepository.deleteByIdAndUserId(addressId, userId);
    }

    private UserProfileResponse mapToResponse(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getPhone(),
                user.getEmail(),
                user.getName(),
                user.getProfileImageUrl(),
                user.getStatus(),
                user.getKycStatus(),
                user.getRating(),
                user.getTotalRides(),
                user.getEmergencyContactName(),
                user.getEmergencyContactPhone(),
                user.getCreatedAt()
        );
    }

    private SavedAddressResponse mapToAddressResponse(SavedAddress address) {
        return new SavedAddressResponse(
                address.getId(),
                address.getLabel(),
                address.getAddress(),
                address.getLatitude(),
                address.getLongitude(),
                address.isDefault(),
                address.getCreatedAt()
        );
    }
}
