package com.ride.enjoy.user.service;

import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.entity.Referral;
import com.ride.enjoy.user.entity.ReferralCode;
import com.ride.enjoy.user.entity.ReferralReward;
import com.ride.enjoy.user.entity.User;
import com.ride.enjoy.user.enums.ReferralStatus;
import com.ride.enjoy.user.enums.RewardStatus;
import com.ride.enjoy.user.enums.RewardType;
import com.ride.enjoy.user.exception.InvalidReferralCodeException;
import com.ride.enjoy.user.exception.ReferralException;
import com.ride.enjoy.user.exception.UserNotFoundException;
import com.ride.enjoy.user.repository.ReferralCodeRepository;
import com.ride.enjoy.user.repository.ReferralRepository;
import com.ride.enjoy.user.repository.ReferralRewardRepository;
import com.ride.enjoy.user.repository.UserRepository;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReferralService {

    private static final BigDecimal REFERRER_REWARD = new BigDecimal("100.00");
    private static final BigDecimal REFEREE_DISCOUNT = new BigDecimal("50.00");
    private static final BigDecimal MILESTONE_BONUS = new BigDecimal("500.00");
    private static final int MILESTONE_REFERRALS = 5;
    private static final int REFERRAL_CODE_LENGTH = 8;
    private static final String REFERRAL_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final ReferralCodeRepository referralCodeRepository;
    private final ReferralRepository referralRepository;
    private final ReferralRewardRepository referralRewardRepository;
    private final UserRepository userRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final SecureRandom random = new SecureRandom();

    public ReferralService(ReferralCodeRepository referralCodeRepository,
                           ReferralRepository referralRepository,
                           ReferralRewardRepository referralRewardRepository,
                           UserRepository userRepository,
                           KafkaTemplate<String, Object> kafkaTemplate) {
        this.referralCodeRepository = referralCodeRepository;
        this.referralRepository = referralRepository;
        this.referralRewardRepository = referralRewardRepository;
        this.userRepository = userRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    /**
     * Generate or retrieve a referral code for a user
     */
    @Transactional
    public ReferralCodeResponse generateReferralCode(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));

        ReferralCode referralCode = referralCodeRepository.findByUserId(userId)
                .orElseGet(() -> createNewReferralCode(userId));

        return mapToReferralCodeResponse(referralCode, user.getName());
    }

    /**
     * Apply a referral code for a new user
     */
    @Transactional
    public ReferralResponse applyReferralCode(ApplyReferralRequest request) {
        // Validate the new user exists
        User referee = userRepository.findById(request.userId())
                .orElseThrow(() -> new UserNotFoundException("User not found: " + request.userId()));

        // Check if user already has been referred
        if (referralRepository.existsByRefereeId(request.userId())) {
            throw new ReferralException("User has already used a referral code");
        }

        // Find and validate the referral code
        ReferralCode referralCode = referralCodeRepository.findByCodeAndIsActiveTrue(request.referralCode().toUpperCase())
                .orElseThrow(() -> new InvalidReferralCodeException("Invalid or inactive referral code"));

        // Cannot refer yourself
        if (referralCode.getUserId().equals(request.userId())) {
            throw new ReferralException("Cannot use your own referral code");
        }

        // Get referrer details
        User referrer = userRepository.findById(referralCode.getUserId())
                .orElseThrow(() -> new UserNotFoundException("Referrer not found"));

        // Create the referral
        Referral referral = new Referral();
        referral.setReferrerId(referralCode.getUserId());
        referral.setRefereeId(request.userId());
        referral.setCode(referralCode.getCode());
        referral.setStatus(ReferralStatus.PENDING);
        referral.setReferrerRewardAmount(REFERRER_REWARD);
        referral.setRefereeRewardAmount(REFEREE_DISCOUNT);

        Referral savedReferral = referralRepository.save(referral);

        // Create pending referee discount reward
        ReferralReward refereeReward = new ReferralReward();
        refereeReward.setUserId(request.userId());
        refereeReward.setReferralId(savedReferral.getId());
        refereeReward.setType(RewardType.REFEREE_DISCOUNT);
        refereeReward.setAmount(REFEREE_DISCOUNT);
        refereeReward.setStatus(RewardStatus.CREDITED);
        refereeReward.setDescription("Welcome discount - " + REFEREE_DISCOUNT + " off your first ride!");
        refereeReward.setCreditedAt(LocalDateTime.now());
        refereeReward.setExpiresAt(LocalDateTime.now().plusDays(30));

        referralRewardRepository.save(refereeReward);

        // Update referral code usage count
        referralCode.setUsageCount(referralCode.getUsageCount() + 1);
        referralCodeRepository.save(referralCode);

        // Send Kafka event
        kafkaTemplate.send("referral-events", "referral.applied", savedReferral);

        return mapToReferralResponse(savedReferral, referrer.getName(), referee.getName());
    }

    /**
     * Track referral reward when referee completes first ride
     */
    @Transactional
    public void trackReferralReward(Long refereeId) {
        // Find pending referral for this referee
        Referral referral = referralRepository.findByRefereeIdAndStatus(refereeId, ReferralStatus.PENDING)
                .orElse(null);

        if (referral == null) {
            return; // No pending referral
        }

        // Complete the referral
        referral.setStatus(ReferralStatus.COMPLETED);
        referral.setCompletedAt(LocalDateTime.now());
        referralRepository.save(referral);

        // Credit referrer reward
        ReferralReward referrerReward = new ReferralReward();
        referrerReward.setUserId(referral.getReferrerId());
        referrerReward.setReferralId(referral.getId());
        referrerReward.setType(RewardType.REFERRER_REWARD);
        referrerReward.setAmount(REFERRER_REWARD);
        referrerReward.setStatus(RewardStatus.CREDITED);
        referrerReward.setDescription("Referral reward - friend completed first ride!");
        referrerReward.setCreditedAt(LocalDateTime.now());

        referralRewardRepository.save(referrerReward);

        // Update referral code total earnings
        ReferralCode referralCode = referralCodeRepository.findByUserId(referral.getReferrerId())
                .orElse(null);
        if (referralCode != null) {
            referralCode.setTotalEarnings(referralCode.getTotalEarnings().add(REFERRER_REWARD));
            referralCodeRepository.save(referralCode);
        }

        // Check for milestone bonus
        checkAndCreditMilestoneBonus(referral.getReferrerId());

        // Send Kafka event
        kafkaTemplate.send("referral-events", "referral.completed", referral);
    }

    /**
     * Get referral statistics for a user
     */
    public ReferralStatsResponse getReferralStats(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));

        ReferralCode referralCode = referralCodeRepository.findByUserId(userId)
                .orElse(null);

        String code = referralCode != null ? referralCode.getCode() : null;

        long totalReferrals = referralRepository.countByReferrerId(userId);
        long completedReferrals = referralRepository.countCompletedReferrals(userId);
        long pendingReferrals = referralRepository.countByReferrerIdAndStatus(userId, ReferralStatus.PENDING);

        BigDecimal totalEarnings = referralRewardRepository.getTotalEarnings(userId);
        BigDecimal pendingEarnings = referralRewardRepository.getPendingEarnings(userId);

        int referralsToNextBonus = MILESTONE_REFERRALS - ((int) completedReferrals % MILESTONE_REFERRALS);
        if (referralsToNextBonus == MILESTONE_REFERRALS && completedReferrals > 0) {
            referralsToNextBonus = MILESTONE_REFERRALS;
        }

        return new ReferralStatsResponse(
                userId,
                code,
                (int) totalReferrals,
                (int) pendingReferrals,
                (int) completedReferrals,
                totalEarnings,
                pendingEarnings,
                referralsToNextBonus,
                MILESTONE_BONUS
        );
    }

    /**
     * Get referral history for a user
     */
    public ReferralHistoryResponse getReferralHistory(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));

        List<Referral> referrals = referralRepository.findByReferrerIdOrderByCreatedAtDesc(userId);
        List<ReferralReward> rewards = referralRewardRepository.findByUserIdOrderByCreatedAtDesc(userId);

        List<ReferralResponse> referralResponses = referrals.stream()
                .map(r -> {
                    String referrerName = getUserName(r.getReferrerId());
                    String refereeName = getUserName(r.getRefereeId());
                    return mapToReferralResponse(r, referrerName, refereeName);
                })
                .toList();

        List<ReferralRewardResponse> rewardResponses = rewards.stream()
                .map(this::mapToReferralRewardResponse)
                .toList();

        ReferralStatsResponse stats = getReferralStats(userId);

        return new ReferralHistoryResponse(referralResponses, rewardResponses, stats);
    }

    /**
     * Get top referrers for admin dashboard
     */
    public List<ReferralCodeResponse> getTopReferrers(int limit) {
        return referralCodeRepository.findTopReferrers().stream()
                .limit(limit)
                .map(rc -> {
                    String userName = getUserName(rc.getUserId());
                    return mapToReferralCodeResponse(rc, userName);
                })
                .toList();
    }

    /**
     * Get all referrals for admin (with optional status filter)
     */
    public List<ReferralResponse> getAllReferrals(ReferralStatus status) {
        List<Referral> referrals;
        if (status != null) {
            referrals = referralRepository.findAll().stream()
                    .filter(r -> r.getStatus() == status)
                    .toList();
        } else {
            referrals = referralRepository.findAll();
        }

        return referrals.stream()
                .map(r -> {
                    String referrerName = getUserName(r.getReferrerId());
                    String refereeName = getUserName(r.getRefereeId());
                    return mapToReferralResponse(r, referrerName, refereeName);
                })
                .toList();
    }

    /**
     * Check for potential fraud (e.g., multiple referrals from same device/IP)
     */
    public List<ReferralResponse> getFlaggedReferrals() {
        // In a real implementation, this would check for suspicious patterns
        // For now, we'll return referrals that were created in quick succession
        LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
        return referralRepository.findReferralsBetweenDates(oneHourAgo, LocalDateTime.now())
                .stream()
                .map(r -> {
                    String referrerName = getUserName(r.getReferrerId());
                    String refereeName = getUserName(r.getRefereeId());
                    return mapToReferralResponse(r, referrerName, refereeName);
                })
                .toList();
    }

    // Private helper methods

    private ReferralCode createNewReferralCode(Long userId) {
        String code = generateUniqueCode();

        ReferralCode referralCode = new ReferralCode();
        referralCode.setUserId(userId);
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

    private void checkAndCreditMilestoneBonus(Long userId) {
        long completedReferrals = referralRepository.countCompletedReferrals(userId);

        // Check if user just hit a milestone
        if (completedReferrals > 0 && completedReferrals % MILESTONE_REFERRALS == 0) {
            // Create milestone bonus reward
            ReferralReward milestoneReward = new ReferralReward();
            milestoneReward.setUserId(userId);
            milestoneReward.setReferralId(0L); // No specific referral for milestone
            milestoneReward.setType(RewardType.MILESTONE_BONUS);
            milestoneReward.setAmount(MILESTONE_BONUS);
            milestoneReward.setStatus(RewardStatus.CREDITED);
            milestoneReward.setDescription("Milestone bonus for " + completedReferrals + " successful referrals!");
            milestoneReward.setCreditedAt(LocalDateTime.now());

            referralRewardRepository.save(milestoneReward);

            // Update referral code total earnings
            ReferralCode referralCode = referralCodeRepository.findByUserId(userId).orElse(null);
            if (referralCode != null) {
                referralCode.setTotalEarnings(referralCode.getTotalEarnings().add(MILESTONE_BONUS));
                referralCodeRepository.save(referralCode);
            }

            // Send Kafka event for milestone
            kafkaTemplate.send("referral-events", "referral.milestone",
                    new MilestoneEvent(userId, (int) completedReferrals, MILESTONE_BONUS));
        }
    }

    private String getUserName(Long userId) {
        return userRepository.findById(userId)
                .map(User::getName)
                .orElse("Unknown User");
    }

    private ReferralCodeResponse mapToReferralCodeResponse(ReferralCode referralCode, String userName) {
        String shareMessage = String.format(
                "Join Enjoy Ride and get Rs.%s off your first ride! Use my referral code: %s",
                REFEREE_DISCOUNT.intValue(),
                referralCode.getCode()
        );

        return new ReferralCodeResponse(
                referralCode.getId(),
                referralCode.getUserId(),
                referralCode.getCode(),
                referralCode.getUsageCount(),
                referralCode.getTotalEarnings(),
                referralCode.getIsActive(),
                shareMessage,
                referralCode.getCreatedAt()
        );
    }

    private ReferralResponse mapToReferralResponse(Referral referral, String referrerName, String refereeName) {
        return new ReferralResponse(
                referral.getId(),
                referral.getReferrerId(),
                referrerName,
                referral.getRefereeId(),
                refereeName,
                referral.getCode(),
                referral.getStatus(),
                referral.getReferrerRewardAmount(),
                referral.getRefereeRewardAmount(),
                referral.getCreatedAt(),
                referral.getCompletedAt()
        );
    }

    private ReferralRewardResponse mapToReferralRewardResponse(ReferralReward reward) {
        return new ReferralRewardResponse(
                reward.getId(),
                reward.getUserId(),
                reward.getReferralId(),
                reward.getType(),
                reward.getAmount(),
                reward.getStatus(),
                reward.getDescription(),
                reward.getCreatedAt(),
                reward.getCreditedAt(),
                reward.getExpiresAt()
        );
    }

    public record MilestoneEvent(Long userId, int totalReferrals, BigDecimal bonusAmount) {}
}
