package com.ride.enjoy.driver.service;

import com.ride.enjoy.driver.dto.*;
import com.ride.enjoy.driver.entity.Driver;
import com.ride.enjoy.driver.entity.DriverReferral;
import com.ride.enjoy.driver.entity.DriverReferralCode;
import com.ride.enjoy.driver.entity.DriverReferralReward;
import com.ride.enjoy.driver.enums.DriverReferralStatus;
import com.ride.enjoy.driver.enums.DriverRewardStatus;
import com.ride.enjoy.driver.enums.DriverRewardType;
import com.ride.enjoy.driver.exception.DriverNotFoundException;
import com.ride.enjoy.driver.exception.DriverReferralException;
import com.ride.enjoy.driver.repository.DriverReferralCodeRepository;
import com.ride.enjoy.driver.repository.DriverReferralRepository;
import com.ride.enjoy.driver.repository.DriverReferralRewardRepository;
import com.ride.enjoy.driver.repository.DriverRepository;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DriverReferralService {

    private static final BigDecimal REFERRER_REWARD = new BigDecimal("500.00");
    private static final BigDecimal REFEREE_BONUS = new BigDecimal("200.00");
    private static final int RIDES_FOR_REFERRER_REWARD = 10;
    private static final int RIDES_FOR_REFEREE_BONUS = 5;
    private static final int REFERRAL_CODE_LENGTH = 8;
    private static final String REFERRAL_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final DriverReferralCodeRepository referralCodeRepository;
    private final DriverReferralRepository referralRepository;
    private final DriverReferralRewardRepository referralRewardRepository;
    private final DriverRepository driverRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final SecureRandom random = new SecureRandom();

    public DriverReferralService(DriverReferralCodeRepository referralCodeRepository,
                                  DriverReferralRepository referralRepository,
                                  DriverReferralRewardRepository referralRewardRepository,
                                  DriverRepository driverRepository,
                                  KafkaTemplate<String, Object> kafkaTemplate) {
        this.referralCodeRepository = referralCodeRepository;
        this.referralRepository = referralRepository;
        this.referralRewardRepository = referralRewardRepository;
        this.driverRepository = driverRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    /**
     * Generate or retrieve a referral code for a driver
     */
    @Transactional
    public DriverReferralCodeResponse generateReferralCode(Long driverId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        DriverReferralCode referralCode = referralCodeRepository.findByDriverId(driverId)
                .orElseGet(() -> createNewReferralCode(driverId));

        return mapToReferralCodeResponse(referralCode, driver.getName());
    }

    /**
     * Apply a referral code for a new driver
     */
    @Transactional
    public DriverReferralResponse applyReferralCode(ApplyDriverReferralRequest request) {
        Driver referee = driverRepository.findById(request.driverId())
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + request.driverId()));

        if (referralRepository.existsByRefereeId(request.driverId())) {
            throw new DriverReferralException("Driver has already used a referral code");
        }

        DriverReferralCode referralCode = referralCodeRepository.findByCodeAndIsActiveTrue(request.referralCode().toUpperCase())
                .orElseThrow(() -> new DriverReferralException("Invalid or inactive referral code"));

        if (referralCode.getDriverId().equals(request.driverId())) {
            throw new DriverReferralException("Cannot use your own referral code");
        }

        Driver referrer = driverRepository.findById(referralCode.getDriverId())
                .orElseThrow(() -> new DriverNotFoundException("Referrer driver not found"));

        DriverReferral referral = new DriverReferral();
        referral.setReferrerId(referralCode.getDriverId());
        referral.setRefereeId(request.driverId());
        referral.setCode(referralCode.getCode());
        referral.setStatus(DriverReferralStatus.PENDING);
        referral.setReferrerRewardAmount(REFERRER_REWARD);
        referral.setRefereeRewardAmount(REFEREE_BONUS);
        referral.setRidesRequiredForReferrerReward(RIDES_FOR_REFERRER_REWARD);
        referral.setRidesRequiredForRefereeBonus(RIDES_FOR_REFEREE_BONUS);

        DriverReferral savedReferral = referralRepository.save(referral);

        referralCode.setUsageCount(referralCode.getUsageCount() + 1);
        referralCodeRepository.save(referralCode);

        kafkaTemplate.send("driver-referral-events", "driver.referral.applied", savedReferral);

        return mapToReferralResponse(savedReferral, referrer.getName(), referee.getName());
    }

    /**
     * Track referee's ride completion and credit rewards
     */
    @Transactional
    public void trackRideCompletion(Long refereeId) {
        List<DriverReferralStatus> activeStatuses = List.of(
                DriverReferralStatus.PENDING,
                DriverReferralStatus.IN_PROGRESS
        );

        DriverReferral referral = referralRepository.findByRefereeIdAndStatusIn(refereeId, activeStatuses)
                .orElse(null);

        if (referral == null) {
            return;
        }

        referral.setRefereeRidesCompleted(referral.getRefereeRidesCompleted() + 1);

        if (referral.getStatus() == DriverReferralStatus.PENDING) {
            referral.setStatus(DriverReferralStatus.IN_PROGRESS);
        }

        // Check if referee qualifies for bonus (5 rides)
        if (!referral.getRefereeRewardCredited() &&
            referral.getRefereeRidesCompleted() >= referral.getRidesRequiredForRefereeBonus()) {
            creditRefereeBonus(referral);
        }

        // Check if referrer qualifies for reward (10 rides by referee)
        if (!referral.getReferrerRewardCredited() &&
            referral.getRefereeRidesCompleted() >= referral.getRidesRequiredForReferrerReward()) {
            creditReferrerReward(referral);
            referral.setStatus(DriverReferralStatus.COMPLETED);
            referral.setCompletedAt(LocalDateTime.now());
        }

        referralRepository.save(referral);
    }

    /**
     * Get referral statistics for a driver
     */
    public DriverReferralStatsResponse getReferralStats(Long driverId) {
        driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        DriverReferralCode referralCode = referralCodeRepository.findByDriverId(driverId).orElse(null);
        String code = referralCode != null ? referralCode.getCode() : null;

        long totalReferrals = referralRepository.countByReferrerId(driverId);
        long completedReferrals = referralRepository.countCompletedReferrals(driverId);
        long pendingReferrals = referralRepository.countByReferrerIdAndStatus(driverId, DriverReferralStatus.PENDING)
                + referralRepository.countByReferrerIdAndStatus(driverId, DriverReferralStatus.IN_PROGRESS);

        BigDecimal totalEarnings = referralRewardRepository.getTotalEarnings(driverId);
        BigDecimal pendingEarnings = referralRewardRepository.getPendingEarnings(driverId);

        int referralsToNextMilestone = 5 - ((int) completedReferrals % 5);
        if (referralsToNextMilestone == 5 && completedReferrals > 0) {
            referralsToNextMilestone = 5;
        }

        return new DriverReferralStatsResponse(
                driverId,
                code,
                (int) totalReferrals,
                (int) pendingReferrals,
                (int) completedReferrals,
                totalEarnings,
                pendingEarnings,
                referralsToNextMilestone,
                new BigDecimal("1000.00") // Milestone bonus
        );
    }

    /**
     * Get referral history for a driver
     */
    public List<DriverReferralResponse> getReferralHistory(Long driverId) {
        driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        return referralRepository.findByReferrerIdOrderByCreatedAtDesc(driverId).stream()
                .map(r -> {
                    String referrerName = getDriverName(r.getReferrerId());
                    String refereeName = getDriverName(r.getRefereeId());
                    return mapToReferralResponse(r, referrerName, refereeName);
                })
                .toList();
    }

    /**
     * Get top referring drivers (for admin)
     */
    public List<DriverReferralCodeResponse> getTopReferrers(int limit) {
        return referralCodeRepository.findTopReferrers().stream()
                .limit(limit)
                .map(rc -> {
                    String driverName = getDriverName(rc.getDriverId());
                    return mapToReferralCodeResponse(rc, driverName);
                })
                .toList();
    }

    // Private helper methods

    private void creditRefereeBonus(DriverReferral referral) {
        DriverReferralReward reward = new DriverReferralReward();
        reward.setDriverId(referral.getRefereeId());
        reward.setReferralId(referral.getId());
        reward.setType(DriverRewardType.REFEREE_BONUS);
        reward.setAmount(REFEREE_BONUS);
        reward.setStatus(DriverRewardStatus.CREDITED);
        reward.setDescription("Referral bonus for completing " + RIDES_FOR_REFEREE_BONUS + " rides!");
        reward.setCreditedAt(LocalDateTime.now());

        referralRewardRepository.save(reward);
        referral.setRefereeRewardCredited(true);

        // Update driver wallet balance
        Driver referee = driverRepository.findById(referral.getRefereeId()).orElse(null);
        if (referee != null) {
            referee.setWalletBalance(referee.getWalletBalance().add(REFEREE_BONUS));
            driverRepository.save(referee);
        }

        kafkaTemplate.send("driver-referral-events", "driver.referral.referee.bonus.credited", reward);
    }

    private void creditReferrerReward(DriverReferral referral) {
        DriverReferralReward reward = new DriverReferralReward();
        reward.setDriverId(referral.getReferrerId());
        reward.setReferralId(referral.getId());
        reward.setType(DriverRewardType.REFERRER_REWARD);
        reward.setAmount(REFERRER_REWARD);
        reward.setStatus(DriverRewardStatus.CREDITED);
        reward.setDescription("Referral reward - referred driver completed " + RIDES_FOR_REFERRER_REWARD + " rides!");
        reward.setCreditedAt(LocalDateTime.now());

        referralRewardRepository.save(reward);
        referral.setReferrerRewardCredited(true);

        // Update referral code total earnings
        DriverReferralCode referralCode = referralCodeRepository.findByDriverId(referral.getReferrerId()).orElse(null);
        if (referralCode != null) {
            referralCode.setTotalEarnings(referralCode.getTotalEarnings().add(REFERRER_REWARD));
            referralCodeRepository.save(referralCode);
        }

        // Update driver wallet balance
        Driver referrer = driverRepository.findById(referral.getReferrerId()).orElse(null);
        if (referrer != null) {
            referrer.setWalletBalance(referrer.getWalletBalance().add(REFERRER_REWARD));
            driverRepository.save(referrer);
        }

        kafkaTemplate.send("driver-referral-events", "driver.referral.referrer.reward.credited", reward);
    }

    private DriverReferralCode createNewReferralCode(Long driverId) {
        String code = generateUniqueCode();

        DriverReferralCode referralCode = new DriverReferralCode();
        referralCode.setDriverId(driverId);
        referralCode.setCode(code);
        referralCode.setUsageCount(0);
        referralCode.setTotalEarnings(BigDecimal.ZERO);
        referralCode.setIsActive(true);

        return referralCodeRepository.save(referralCode);
    }

    private String generateUniqueCode() {
        String code;
        do {
            code = generateRandomCode();
        } while (referralCodeRepository.existsByCode(code));
        return code;
    }

    private String generateRandomCode() {
        StringBuilder sb = new StringBuilder(REFERRAL_CODE_LENGTH);
        for (int i = 0; i < REFERRAL_CODE_LENGTH; i++) {
            sb.append(REFERRAL_CODE_CHARS.charAt(random.nextInt(REFERRAL_CODE_CHARS.length())));
        }
        return sb.toString();
    }

    private String getDriverName(Long driverId) {
        return driverRepository.findById(driverId)
                .map(Driver::getName)
                .orElse("Unknown Driver");
    }

    private DriverReferralCodeResponse mapToReferralCodeResponse(DriverReferralCode referralCode, String driverName) {
        String shareMessage = String.format(
                "Join Enjoy Ride as a driver partner and earn Rs.%s bonus after your first %d rides! Use my referral code: %s",
                REFEREE_BONUS.intValue(),
                RIDES_FOR_REFEREE_BONUS,
                referralCode.getCode()
        );

        return new DriverReferralCodeResponse(
                referralCode.getId(),
                referralCode.getDriverId(),
                referralCode.getCode(),
                referralCode.getUsageCount(),
                referralCode.getTotalEarnings(),
                referralCode.getIsActive(),
                shareMessage,
                referralCode.getCreatedAt()
        );
    }

    private DriverReferralResponse mapToReferralResponse(DriverReferral referral, String referrerName, String refereeName) {
        return new DriverReferralResponse(
                referral.getId(),
                referral.getReferrerId(),
                referrerName,
                referral.getRefereeId(),
                refereeName,
                referral.getCode(),
                referral.getStatus(),
                referral.getRefereeRidesCompleted(),
                referral.getRidesRequiredForReferrerReward(),
                referral.getRidesRequiredForRefereeBonus(),
                referral.getReferrerRewardAmount(),
                referral.getRefereeRewardAmount(),
                referral.getReferrerRewardCredited(),
                referral.getRefereeRewardCredited(),
                referral.getCreatedAt(),
                referral.getCompletedAt()
        );
    }
}
