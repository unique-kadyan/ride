package com.ride.enjoy.driver.dto;

import com.ride.enjoy.driver.enums.IncentiveType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record DriverIncentiveProgressResponse(
    Long id,
    Long incentiveId,
    String name,
    String description,
    IncentiveType type,
    Integer target,
    Integer currentProgress,
    Double progressPercentage,
    BigDecimal bonusAmount,
    BigDecimal multiplier,
    LocalDate startDate,
    LocalDate endDate,
    LocalTime peakStartTime,
    LocalTime peakEndTime,
    Boolean completed,
    LocalDateTime completedAt,
    LocalDateTime claimedAt,
    BigDecimal bonusEarned,
    Long daysRemaining,
    Long hoursRemaining,
    Boolean isClaimable,
    String tips
) {
    public static DriverIncentiveProgressResponse fromEntities(
            com.ride.enjoy.driver.entity.DriverIncentiveProgress progress,
            com.ride.enjoy.driver.entity.Incentive incentive) {

        LocalDate today = LocalDate.now();
        long daysRemaining = java.time.temporal.ChronoUnit.DAYS.between(today, incentive.getEndDate());
        if (daysRemaining < 0) daysRemaining = 0;

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime endOfDay = incentive.getEndDate().atTime(23, 59, 59);
        long hoursRemaining = java.time.temporal.ChronoUnit.HOURS.between(now, endOfDay);
        if (hoursRemaining < 0) hoursRemaining = 0;

        boolean isClaimable = progress.getCompleted() && progress.getClaimedAt() == null;

        String tips = generateTips(incentive.getType(), progress.getCurrentProgress(), incentive.getTarget());

        return new DriverIncentiveProgressResponse(
            progress.getId(),
            incentive.getId(),
            incentive.getName(),
            incentive.getDescription(),
            incentive.getType(),
            incentive.getTarget(),
            progress.getCurrentProgress(),
            progress.getProgressPercentage(incentive.getTarget()),
            incentive.getBonusAmount(),
            incentive.getMultiplier(),
            incentive.getStartDate(),
            incentive.getEndDate(),
            incentive.getPeakStartTime(),
            incentive.getPeakEndTime(),
            progress.getCompleted(),
            progress.getCompletedAt(),
            progress.getClaimedAt(),
            progress.getBonusEarned(),
            daysRemaining,
            hoursRemaining,
            isClaimable,
            tips
        );
    }

    private static String generateTips(IncentiveType type, Integer currentProgress, Integer target) {
        int remaining = target - currentProgress;
        if (remaining <= 0) return "Congratulations! You've completed this incentive.";

        return switch (type) {
            case RIDES_COUNT -> String.format("Complete %d more rides to earn the bonus!", remaining);
            case EARNINGS_TARGET -> String.format("Earn %d more to reach your target!", remaining);
            case PEAK_HOURS -> "Complete rides between 8-10 AM or 6-8 PM for peak hour bonus!";
            case STREAK -> String.format("Accept %d more consecutive rides without rejection!", remaining);
            case ACCEPTANCE_RATE -> "Keep accepting ride requests to maintain a high acceptance rate!";
            case REFERRAL -> String.format("Refer %d more drivers to earn your bonus!", remaining);
            default -> "Keep going to complete this incentive!";
        };
    }
}
