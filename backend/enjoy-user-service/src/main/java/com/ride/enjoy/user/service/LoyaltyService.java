package com.ride.enjoy.user.service;

import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.entity.*;
import com.ride.enjoy.user.enums.LoyaltyTier;
import com.ride.enjoy.user.enums.PointsTransactionType;
import com.ride.enjoy.user.exception.LoyaltyException;
import com.ride.enjoy.user.exception.UserNotFoundException;
import com.ride.enjoy.user.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LoyaltyService {

    private static final int POINTS_PER_10_RUPEES = 1;
    private static final int TIER_VALIDITY_MONTHS = 12;

    private final LoyaltyAccountRepository loyaltyAccountRepository;
    private final PointsTransactionRepository pointsTransactionRepository;
    private final LoyaltyRewardRepository loyaltyRewardRepository;
    private final RedeemedRewardRepository redeemedRewardRepository;
    private final UserRepository userRepository;
    private final PointsPackageRepository pointsPackageRepository;
    private final PointsPurchaseRepository pointsPurchaseRepository;

    public LoyaltyService(LoyaltyAccountRepository loyaltyAccountRepository,
                          PointsTransactionRepository pointsTransactionRepository,
                          LoyaltyRewardRepository loyaltyRewardRepository,
                          RedeemedRewardRepository redeemedRewardRepository,
                          UserRepository userRepository,
                          PointsPackageRepository pointsPackageRepository,
                          PointsPurchaseRepository pointsPurchaseRepository) {
        this.loyaltyAccountRepository = loyaltyAccountRepository;
        this.pointsTransactionRepository = pointsTransactionRepository;
        this.loyaltyRewardRepository = loyaltyRewardRepository;
        this.redeemedRewardRepository = redeemedRewardRepository;
        this.userRepository = userRepository;
        this.pointsPackageRepository = pointsPackageRepository;
        this.pointsPurchaseRepository = pointsPurchaseRepository;
    }

    /**
     * Get or create a loyalty account for a user
     */
    public LoyaltyAccount getOrCreateAccount(Long userId) {
        return loyaltyAccountRepository.findByUserId(userId)
                .orElseGet(() -> {
                    // Verify user exists
                    if (!userRepository.existsById(userId)) {
                        throw new UserNotFoundException("User not found: " + userId);
                    }

                    LoyaltyAccount account = new LoyaltyAccount();
                    account.setUserId(userId);
                    account.setPoints(0);
                    account.setLifetimePoints(0);
                    account.setTier(LoyaltyTier.BRONZE);
                    return loyaltyAccountRepository.save(account);
                });
    }

    /**
     * Get loyalty status for a user
     */
    public LoyaltyStatusResponse getLoyaltyStatus(Long userId) {
        LoyaltyAccount account = getOrCreateAccount(userId);
        return buildLoyaltyStatusResponse(account);
    }

    /**
     * Earn points from a completed ride
     */
    @Transactional
    public PointsTransactionResponse earnPoints(Long userId, Long rideId, Double fareAmount, boolean isPoolRide) {
        LoyaltyAccount account = getOrCreateAccount(userId);

        // Calculate base points (1 point per ₹10 spent)
        int basePoints = (int) (fareAmount / 10);

        // Apply tier bonus
        double bonusMultiplier = 1 + (account.getTier().getBonusPercentage() / 100);
        int totalPoints = (int) Math.ceil(basePoints * bonusMultiplier);

        if (isPoolRide) {
            totalPoints = totalPoints * 2;
        }

        if (totalPoints <= 0) {
            totalPoints = 1; // Minimum 1 point per ride
        }

        // Add points to account
        account.addPoints(totalPoints);
        loyaltyAccountRepository.save(account);

        // Check for tier upgrade
        upgradeToTier(userId);

        // Create transaction record
        PointsTransaction transaction = new PointsTransaction();
        transaction.setUserId(userId);
        transaction.setType(PointsTransactionType.EARNED);
        transaction.setPoints(totalPoints);
        transaction.setRideId(rideId);
        String poolLabel = isPoolRide ? " (2x pool bonus)" : "";
        transaction.setDescription(String.format("Earned %d points for ride (₹%.2f fare)%s", totalPoints, fareAmount, poolLabel));

        PointsTransaction saved = pointsTransactionRepository.save(transaction);
        return mapToTransactionResponse(saved);
    }

    /**
     * Award bonus points to the pool creator when co-passengers complete the ride.
     * The user who shares their cab gets 50 points per co-passenger who completes the ride.
     */
    private static final int POOL_CREATOR_BONUS_PER_COPASSENGER = 50;

    @Transactional
    public PointsTransactionResponse earnPoolCreatorBonus(Long creatorUserId, Long rideId, int coPassengerCount) {
        LoyaltyAccount account = getOrCreateAccount(creatorUserId);

        int bonusPoints = POOL_CREATOR_BONUS_PER_COPASSENGER * coPassengerCount;

        // Apply tier bonus on top
        double bonusMultiplier = 1 + (account.getTier().getBonusPercentage() / 100);
        int totalBonus = (int) Math.ceil(bonusPoints * bonusMultiplier);

        account.addPoints(totalBonus);
        loyaltyAccountRepository.save(account);

        upgradeToTier(creatorUserId);

        PointsTransaction transaction = new PointsTransaction();
        transaction.setUserId(creatorUserId);
        transaction.setType(PointsTransactionType.POOL_CREATOR_BONUS);
        transaction.setPoints(totalBonus);
        transaction.setRideId(rideId);
        transaction.setDescription(String.format(
                "Pool sharing bonus: %d co-passenger(s) completed the ride (+%d points)",
                coPassengerCount, totalBonus));

        PointsTransaction saved = pointsTransactionRepository.save(transaction);
        return mapToTransactionResponse(saved);
    }

    @Transactional
    public PayWithPointsResponse payWithPoints(Long userId, Integer pointsToUse, Long rideId) {
        LoyaltyAccount account = getOrCreateAccount(userId);

        if (account.getPoints() < pointsToUse) {
            throw LoyaltyException.insufficientPoints();
        }

        account.deductPoints(pointsToUse);
        loyaltyAccountRepository.save(account);

        PointsTransaction transaction = new PointsTransaction();
        transaction.setUserId(userId);
        transaction.setType(PointsTransactionType.PAYMENT);
        transaction.setPoints(-pointsToUse);
        transaction.setRideId(rideId);
        transaction.setDescription(String.format("Used %d points as fare discount (₹%d off)", pointsToUse, pointsToUse));
        pointsTransactionRepository.save(transaction);

        return new PayWithPointsResponse(pointsToUse, (double) pointsToUse, account.getPoints());
    }

    /**
     * Redeem points for a reward
     */
    @Transactional
    public RedeemedRewardResponse redeemPoints(Long userId, Long rewardId) {
        LoyaltyAccount account = getOrCreateAccount(userId);

        LoyaltyReward reward = loyaltyRewardRepository.findById(rewardId)
                .orElseThrow(LoyaltyException::rewardNotFound);

        if (!reward.getIsActive()) {
            throw LoyaltyException.rewardNotFound();
        }

        // Check tier eligibility
        if (reward.getMinimumTier() != null &&
            account.getTier().ordinal() < reward.getMinimumTier().ordinal()) {
            throw LoyaltyException.rewardNotEligible();
        }

        // Check points balance
        if (account.getPoints() < reward.getPointsCost()) {
            throw LoyaltyException.insufficientPoints();
        }

        // Deduct points
        account.deductPoints(reward.getPointsCost());
        loyaltyAccountRepository.save(account);

        // Create redemption transaction
        PointsTransaction transaction = new PointsTransaction();
        transaction.setUserId(userId);
        transaction.setType(PointsTransactionType.REDEEMED);
        transaction.setPoints(-reward.getPointsCost());
        transaction.setDescription(String.format("Redeemed %d points for %s", reward.getPointsCost(), reward.getName()));
        pointsTransactionRepository.save(transaction);

        // Generate unique coupon code
        String couponCode = generateCouponCode();

        // Create redeemed reward record
        RedeemedReward redeemedReward = new RedeemedReward();
        redeemedReward.setUserId(userId);
        redeemedReward.setRewardId(rewardId);
        redeemedReward.setCode(couponCode);
        redeemedReward.setExpiresAt(LocalDateTime.now().plusDays(reward.getValidDays()));

        RedeemedReward saved = redeemedRewardRepository.save(redeemedReward);
        return mapToRedeemedRewardResponse(saved, reward);
    }

    /**
     * Check and upgrade user tier based on lifetime points
     */
    @Transactional
    public LoyaltyTier upgradeToTier(Long userId) {
        LoyaltyAccount account = getOrCreateAccount(userId);

        LoyaltyTier newTier = LoyaltyTier.fromLifetimePoints(account.getLifetimePoints());

        if (newTier.ordinal() > account.getTier().ordinal()) {
            account.setTier(newTier);
            account.setTierExpiresAt(LocalDateTime.now().plusMonths(TIER_VALIDITY_MONTHS));
            loyaltyAccountRepository.save(account);
        }

        return account.getTier();
    }

    /**
     * Get available rewards for a user
     */
    public List<LoyaltyRewardResponse> getAvailableRewards(Long userId) {
        LoyaltyAccount account = getOrCreateAccount(userId);
        List<LoyaltyReward> rewards = loyaltyRewardRepository.findAvailableForTier(account.getTier());

        return rewards.stream()
                .map(reward -> mapToRewardResponse(reward, account))
                .toList();
    }

    /**
     * Get all active rewards (for admin/browsing)
     */
    public List<LoyaltyRewardResponse> getAllActiveRewards() {
        List<LoyaltyReward> rewards = loyaltyRewardRepository.findByIsActiveTrueOrderByPointsCostAsc();
        return rewards.stream()
                .map(reward -> mapToRewardResponse(reward, null))
                .toList();
    }

    /**
     * Get points history for a user
     */
    public Page<PointsTransactionResponse> getPointsHistory(Long userId, Pageable pageable) {
        Page<PointsTransaction> transactions = pointsTransactionRepository
                .findByUserIdOrderByCreatedAtDesc(userId, pageable);

        List<PointsTransactionResponse> responses = transactions.getContent().stream()
                .map(this::mapToTransactionResponse)
                .toList();

        return new PageImpl<>(responses, pageable, transactions.getTotalElements());
    }

    /**
     * Get redeemed rewards for a user
     */
    public Page<RedeemedRewardResponse> getRedeemedRewards(Long userId, Pageable pageable) {
        Page<RedeemedReward> redeemed = redeemedRewardRepository
                .findByUserIdOrderByCreatedAtDesc(userId, pageable);

        List<RedeemedRewardResponse> responses = redeemed.getContent().stream()
                .map(rr -> {
                    LoyaltyReward reward = loyaltyRewardRepository.findById(rr.getRewardId())
                            .orElse(null);
                    return mapToRedeemedRewardResponse(rr, reward);
                })
                .toList();

        return new PageImpl<>(responses, pageable, redeemed.getTotalElements());
    }

    /**
     * Get active (unused, unexpired) coupons for a user
     */
    public List<RedeemedRewardResponse> getActiveCoupons(Long userId) {
        List<RedeemedReward> activeCoupons = redeemedRewardRepository
                .findByUserIdAndUsedAtIsNullAndExpiresAtAfterOrderByExpiresAtAsc(userId, LocalDateTime.now());

        return activeCoupons.stream()
                .map(rr -> {
                    LoyaltyReward reward = loyaltyRewardRepository.findById(rr.getRewardId())
                            .orElse(null);
                    return mapToRedeemedRewardResponse(rr, reward);
                })
                .toList();
    }

    /**
     * Validate and use a coupon code
     */
    @Transactional
    public RedeemedRewardResponse useCoupon(String code, Long userId, Long rideId) {
        RedeemedReward coupon = redeemedRewardRepository.findByCodeAndUserId(code, userId)
                .orElseThrow(LoyaltyException::couponNotFound);

        if (coupon.isExpired()) {
            throw LoyaltyException.couponExpired();
        }

        if (coupon.isUsed()) {
            throw LoyaltyException.couponAlreadyUsed();
        }

        coupon.setUsedAt(LocalDateTime.now());
        coupon.setUsedForRideId(rideId);
        RedeemedReward saved = redeemedRewardRepository.save(coupon);

        LoyaltyReward reward = loyaltyRewardRepository.findById(coupon.getRewardId())
                .orElse(null);

        return mapToRedeemedRewardResponse(saved, reward);
    }

    /**
     * Get loyalty program statistics (for admin dashboard)
     */
    public LoyaltyStatsResponse getLoyaltyStats() {
        LocalDateTime monthStart = LocalDateTime.now().withDayOfMonth(1).truncatedTo(ChronoUnit.DAYS);

        // Tier distribution
        Map<String, Long> tierDistribution = new LinkedHashMap<>();
        for (LoyaltyTier tier : LoyaltyTier.values()) {
            tierDistribution.put(tier.name(), loyaltyAccountRepository.countByTier(tier));
        }

        // Top rewards by redemption count
        List<Object[]> rewardCounts = redeemedRewardRepository.getRedemptionCountsByReward();
        Map<String, Long> topRewards = new LinkedHashMap<>();
        for (Object[] row : rewardCounts) {
            Long rewardId = (Long) row[0];
            Long count = (Long) row[1];
            loyaltyRewardRepository.findById(rewardId)
                    .ifPresent(reward -> topRewards.put(reward.getName(), count));
            if (topRewards.size() >= 5) break;
        }

        Long totalPointsInCirculation = loyaltyAccountRepository.getTotalPointsInCirculation();
        Long totalLifetimePoints = loyaltyAccountRepository.getTotalLifetimePointsEarned();
        Long pointsEarned = pointsTransactionRepository.sumPointsByTypeSince(PointsTransactionType.EARNED, monthStart);
        Long pointsRedeemed = pointsTransactionRepository.sumPointsByTypeSince(PointsTransactionType.REDEEMED, monthStart);

        return new LoyaltyStatsResponse(
                loyaltyAccountRepository.count(),
                totalPointsInCirculation != null ? totalPointsInCirculation : 0L,
                totalLifetimePoints != null ? totalLifetimePoints : 0L,
                pointsEarned != null ? pointsEarned : 0L,
                pointsRedeemed != null ? Math.abs(pointsRedeemed) : 0L,
                redeemedRewardRepository.countRedeemedSince(monthStart),
                redeemedRewardRepository.countUsedSince(monthStart),
                tierDistribution,
                topRewards
        );
    }

    /**
     * Get available points packages for purchase
     */
    public List<PointsPackageResponse> getPointsPackages() {
        return pointsPackageRepository.findByIsActiveTrueOrderByPriceAsc().stream()
                .map(pkg -> new PointsPackageResponse(
                        pkg.getId(), pkg.getName(), pkg.getPoints(),
                        pkg.getPrice(), pkg.getBonusPoints(), pkg.getTotalPoints(),
                        pkg.getDescription()))
                .toList();
    }

    /**
     * Initiate a points purchase
     */
    @Transactional
    public BuyPointsResponse initiateBuyPoints(Long userId, Long packageId) {
        getOrCreateAccount(userId);

        PointsPackage pkg = pointsPackageRepository.findById(packageId)
                .orElseThrow(() -> new LoyaltyException("Points package not found", "PACKAGE_NOT_FOUND"));

        if (!pkg.getIsActive()) {
            throw new LoyaltyException("Points package is no longer available", "PACKAGE_INACTIVE");
        }

        String orderId = "PTS-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

        PointsPurchase purchase = new PointsPurchase();
        purchase.setUserId(userId);
        purchase.setPackageId(packageId);
        purchase.setOrderId(orderId);
        purchase.setAmount(pkg.getPrice());
        pointsPurchaseRepository.save(purchase);

        return new BuyPointsResponse(orderId, pkg.getPrice(), pkg.getPoints(), pkg.getBonusPoints(), "PENDING");
    }

    /**
     * Complete a points purchase after payment verification
     */
    @Transactional
    public PointsTransactionResponse completeBuyPoints(String orderId) {
        PointsPurchase purchase = pointsPurchaseRepository.findByOrderId(orderId)
                .orElseThrow(() -> new LoyaltyException("Purchase not found", "PURCHASE_NOT_FOUND"));

        if ("COMPLETED".equals(purchase.getStatus())) {
            throw new LoyaltyException("Purchase already completed", "PURCHASE_COMPLETED");
        }

        PointsPackage pkg = pointsPackageRepository.findById(purchase.getPackageId())
                .orElseThrow(() -> new LoyaltyException("Package not found", "PACKAGE_NOT_FOUND"));

        int totalPoints = pkg.getPoints() + pkg.getBonusPoints();

        LoyaltyAccount account = getOrCreateAccount(purchase.getUserId());
        account.addPoints(totalPoints);
        loyaltyAccountRepository.save(account);

        purchase.setStatus("COMPLETED");
        purchase.setPointsCredited(totalPoints);
        purchase.setCompletedAt(LocalDateTime.now());
        pointsPurchaseRepository.save(purchase);

        upgradeToTier(purchase.getUserId());

        PointsTransaction transaction = new PointsTransaction();
        transaction.setUserId(purchase.getUserId());
        transaction.setType(PointsTransactionType.PURCHASED);
        transaction.setPoints(totalPoints);
        transaction.setDescription(String.format("Purchased %s - %d points (+%d bonus)", pkg.getName(), pkg.getPoints(), pkg.getBonusPoints()));

        PointsTransaction saved = pointsTransactionRepository.save(transaction);
        return mapToTransactionResponse(saved);
    }

    // Helper methods

    private LoyaltyStatusResponse buildLoyaltyStatusResponse(LoyaltyAccount account) {
        LoyaltyTier currentTier = account.getTier();
        LoyaltyTier nextTier = currentTier.getNextTier();

        LoyaltyStatusResponse.TierProgress tierProgress = null;
        if (nextTier != null) {
            int pointsToNext = nextTier.getPointsRequired() - account.getLifetimePoints();
            int tierRange = nextTier.getPointsRequired() - currentTier.getPointsRequired();
            int pointsInTier = account.getLifetimePoints() - currentTier.getPointsRequired();
            double progressPercentage = tierRange > 0 ? (double) pointsInTier / tierRange * 100 : 100;

            tierProgress = new LoyaltyStatusResponse.TierProgress(
                    nextTier,
                    Math.max(0, pointsToNext),
                    Math.min(100, Math.max(0, progressPercentage))
            );
        }

        List<LoyaltyStatusResponse.TierBenefit> benefits = buildTierBenefits(currentTier);

        return new LoyaltyStatusResponse(
                account.getUserId(),
                account.getPoints(),
                account.getLifetimePoints(),
                currentTier,
                currentTier.getDisplayName(),
                account.getTierExpiresAt(),
                tierProgress,
                benefits
        );
    }

    private List<LoyaltyStatusResponse.TierBenefit> buildTierBenefits(LoyaltyTier tier) {
        List<LoyaltyStatusResponse.TierBenefit> benefits = new ArrayList<>();

        // Bonus points benefit
        if (tier.getBonusPercentage() > 0) {
            benefits.add(new LoyaltyStatusResponse.TierBenefit(
                    "Bonus Points",
                    String.format("%.0f%% extra points on every ride", tier.getBonusPercentage()),
                    true
            ));
        }

        // Priority support
        benefits.add(new LoyaltyStatusResponse.TierBenefit(
                "Priority Support",
                "Get faster response times from support",
                tier.hasPrioritySupport()
        ));

        // Dedicated support (Platinum only)
        benefits.add(new LoyaltyStatusResponse.TierBenefit(
                "Dedicated Support",
                "Personal support representative",
                tier.hasDedicatedSupport()
        ));

        // Exclusive rewards
        benefits.add(new LoyaltyStatusResponse.TierBenefit(
                "Exclusive Rewards",
                "Access to tier-exclusive rewards",
                tier.ordinal() >= LoyaltyTier.SILVER.ordinal()
        ));

        return benefits;
    }

    private PointsTransactionResponse mapToTransactionResponse(PointsTransaction transaction) {
        return new PointsTransactionResponse(
                transaction.getId(),
                transaction.getType(),
                transaction.getPoints(),
                transaction.getRideId(),
                transaction.getDescription(),
                transaction.getCreatedAt()
        );
    }

    private LoyaltyRewardResponse mapToRewardResponse(LoyaltyReward reward, LoyaltyAccount account) {
        boolean canRedeem = true;
        if (account != null) {
            canRedeem = account.getPoints() >= reward.getPointsCost() &&
                    (reward.getMinimumTier() == null ||
                     account.getTier().ordinal() >= reward.getMinimumTier().ordinal());
        }

        return new LoyaltyRewardResponse(
                reward.getId(),
                reward.getName(),
                reward.getDescription(),
                reward.getPointsCost(),
                reward.getDiscountType(),
                reward.getDiscountValue(),
                reward.getMaxDiscountValue(),
                reward.getValidDays(),
                reward.getMinimumTier(),
                reward.getImageUrl(),
                reward.getTermsAndConditions(),
                canRedeem
        );
    }

    private RedeemedRewardResponse mapToRedeemedRewardResponse(RedeemedReward redeemed, LoyaltyReward reward) {
        String rewardName = reward != null ? reward.getName() : "Unknown Reward";

        return new RedeemedRewardResponse(
                redeemed.getId(),
                redeemed.getRewardId(),
                rewardName,
                redeemed.getCode(),
                reward != null ? reward.getDiscountType() : null,
                reward != null ? reward.getDiscountValue() : null,
                reward != null ? reward.getMaxDiscountValue() : null,
                redeemed.getExpiresAt(),
                redeemed.getUsedAt(),
                redeemed.isValid(),
                redeemed.getCreatedAt()
        );
    }

    private String generateCouponCode() {
        String prefix = "ENJOY";
        String random = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return prefix + random;
    }
}
