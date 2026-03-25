package com.ride.enjoy.driver.service;

import com.ride.enjoy.driver.dto.*;
import com.ride.enjoy.driver.entity.Driver;
import com.ride.enjoy.driver.entity.DriverIncentiveProgress;
import com.ride.enjoy.driver.entity.Incentive;
import com.ride.enjoy.driver.enums.IncentiveType;
import com.ride.enjoy.driver.exception.DriverNotFoundException;
import com.ride.enjoy.driver.repository.DriverIncentiveProgressRepository;
import com.ride.enjoy.driver.repository.DriverRepository;
import com.ride.enjoy.driver.repository.IncentiveRepository;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class IncentiveService {

    private final IncentiveRepository incentiveRepository;
    private final DriverIncentiveProgressRepository progressRepository;
    private final DriverRepository driverRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public IncentiveService(IncentiveRepository incentiveRepository,
                           DriverIncentiveProgressRepository progressRepository,
                           DriverRepository driverRepository,
                           KafkaTemplate<String, Object> kafkaTemplate) {
        this.incentiveRepository = incentiveRepository;
        this.progressRepository = progressRepository;
        this.driverRepository = driverRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    // Get all active incentives (for drivers to see available incentives)
    public List<Incentive> getActiveIncentives() {
        return incentiveRepository.findActiveIncentives(LocalDate.now());
    }

    // Get driver's incentives with progress
    public List<DriverIncentiveProgressResponse> getDriverIncentives(Long driverId) {
        // First ensure driver exists
        driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        // Get active incentives
        List<Incentive> activeIncentives = getActiveIncentives();

        // For each active incentive, get or create progress
        return activeIncentives.stream().map(incentive -> {
            DriverIncentiveProgress progress = progressRepository
                    .findByDriverIdAndIncentiveId(driverId, incentive.getId())
                    .orElseGet(() -> {
                        // Auto-enroll driver in the incentive
                        DriverIncentiveProgress newProgress = new DriverIncentiveProgress();
                        newProgress.setDriverId(driverId);
                        newProgress.setIncentiveId(incentive.getId());
                        newProgress.setCurrentProgress(0);
                        newProgress.setCompleted(false);
                        return progressRepository.save(newProgress);
                    });
            return DriverIncentiveProgressResponse.fromEntities(progress, incentive);
        }).toList();
    }

    // Track incentive progress (called when driver completes rides, etc.)
    @Transactional
    public DriverIncentiveProgressResponse trackIncentiveProgress(IncentiveProgressUpdateRequest request) {
        Incentive incentive = incentiveRepository.findById(request.incentiveId())
                .orElseThrow(() -> new RuntimeException("Incentive not found: " + request.incentiveId()));

        DriverIncentiveProgress progress = progressRepository
                .findByDriverIdAndIncentiveId(request.driverId(), request.incentiveId())
                .orElseGet(() -> {
                    DriverIncentiveProgress newProgress = new DriverIncentiveProgress();
                    newProgress.setDriverId(request.driverId());
                    newProgress.setIncentiveId(request.incentiveId());
                    return newProgress;
                });

        // Update progress based on incentive type
        updateProgressByType(progress, incentive, request);

        // Check if completed
        if (progress.getCurrentProgress() >= incentive.getTarget() && !progress.getCompleted()) {
            progress.setCompleted(true);
            progress.setCompletedAt(LocalDateTime.now());
            progress.setBonusEarned(incentive.getBonusAmount());

            // Send completion event
            kafkaTemplate.send("incentive-events", "incentive.completed",
                    new IncentiveCompletedEvent(request.driverId(), incentive.getId(),
                            incentive.getName(), incentive.getBonusAmount()));
        }

        progress.setLastActivityAt(LocalDateTime.now());
        DriverIncentiveProgress saved = progressRepository.save(progress);

        return DriverIncentiveProgressResponse.fromEntities(saved, incentive);
    }

    private void updateProgressByType(DriverIncentiveProgress progress, Incentive incentive,
                                       IncentiveProgressUpdateRequest request) {
        switch (incentive.getType()) {
            case RIDES_COUNT, WEEKLY_TARGET -> {
                if (request.progressIncrement() != null) {
                    progress.setCurrentProgress(progress.getCurrentProgress() + request.progressIncrement());
                } else if (Boolean.TRUE.equals(request.rideCompleted())) {
                    progress.setCurrentProgress(progress.getCurrentProgress() + 1);
                }
            }
            case EARNINGS_TARGET -> {
                if (request.earningsAmount() != null) {
                    int currentEarnings = progress.getCurrentProgress();
                    progress.setCurrentProgress(currentEarnings + request.earningsAmount().intValue());
                }
            }
            case PEAK_HOURS -> {
                if (Boolean.TRUE.equals(request.isPeakHour()) && Boolean.TRUE.equals(request.rideCompleted())) {
                    progress.setCurrentProgress(progress.getCurrentProgress() + 1);
                    if (request.earningsAmount() != null) {
                        BigDecimal peakEarnings = progress.getPeakHoursEarnings().add(request.earningsAmount());
                        progress.setPeakHoursEarnings(peakEarnings);
                    }
                }
            }
            case STREAK -> {
                if (Boolean.TRUE.equals(request.rideRejected())) {
                    // Reset streak on rejection
                    progress.setCurrentStreak(0);
                    progress.setCurrentProgress(0);
                } else if (Boolean.TRUE.equals(request.rideAccepted())) {
                    progress.setCurrentStreak(progress.getCurrentStreak() + 1);
                    progress.setCurrentProgress(progress.getCurrentStreak());
                }
            }
            case ACCEPTANCE_RATE -> {
                // This would typically be calculated based on total accepts/total requests
                if (request.progressIncrement() != null) {
                    progress.setCurrentProgress(request.progressIncrement());
                }
            }
            case REFERRAL -> {
                if (request.progressIncrement() != null) {
                    progress.setCurrentProgress(progress.getCurrentProgress() + request.progressIncrement());
                }
            }
            default -> {
                if (request.progressIncrement() != null) {
                    progress.setCurrentProgress(progress.getCurrentProgress() + request.progressIncrement());
                }
            }
        }
    }

    // Claim incentive bonus
    @Transactional
    public DriverIncentiveProgressResponse claimIncentiveBonus(Long driverId, Long incentiveId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));

        DriverIncentiveProgress progress = progressRepository
                .findByDriverIdAndIncentiveId(driverId, incentiveId)
                .orElseThrow(() -> new RuntimeException("Progress not found for driver " + driverId + " and incentive " + incentiveId));

        Incentive incentive = incentiveRepository.findById(incentiveId)
                .orElseThrow(() -> new RuntimeException("Incentive not found: " + incentiveId));

        if (!progress.getCompleted()) {
            throw new RuntimeException("Incentive not completed yet");
        }

        if (progress.getClaimedAt() != null) {
            throw new RuntimeException("Bonus already claimed");
        }

        // Mark as claimed
        progress.setClaimedAt(LocalDateTime.now());
        progress.setBonusEarned(incentive.getBonusAmount());

        // Add bonus to driver's wallet
        BigDecimal newBalance = driver.getWalletBalance().add(incentive.getBonusAmount());
        driver.setWalletBalance(newBalance);
        driverRepository.save(driver);

        DriverIncentiveProgress saved = progressRepository.save(progress);

        // Send claim event
        kafkaTemplate.send("incentive-events", "incentive.claimed",
                new IncentiveClaimedEvent(driverId, incentiveId, incentive.getName(),
                        incentive.getBonusAmount(), LocalDateTime.now()));

        return DriverIncentiveProgressResponse.fromEntities(saved, incentive);
    }

    // Admin: Create new incentive
    @Transactional
    public Incentive createIncentive(IncentiveRequest request) {
        Incentive incentive = new Incentive();
        incentive.setName(request.name());
        incentive.setDescription(request.description());
        incentive.setType(request.type());
        incentive.setTarget(request.target());
        incentive.setBonusAmount(request.bonusAmount());
        incentive.setMultiplier(request.multiplier());
        incentive.setStartDate(request.startDate());
        incentive.setEndDate(request.endDate());
        incentive.setPeakStartTime(request.peakStartTime());
        incentive.setPeakEndTime(request.peakEndTime());
        incentive.setCriteria(request.criteria());
        incentive.setMaxParticipants(request.maxParticipants() != null ? request.maxParticipants() : 0);
        incentive.setActive(true);

        Incentive saved = incentiveRepository.save(incentive);

        kafkaTemplate.send("incentive-events", "incentive.created",
                new IncentiveCreatedEvent(saved.getId(), saved.getName(), saved.getType(),
                        saved.getBonusAmount(), saved.getStartDate(), saved.getEndDate()));

        return saved;
    }

    // Admin: Update incentive
    @Transactional
    public Incentive updateIncentive(Long id, IncentiveRequest request) {
        Incentive incentive = incentiveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incentive not found: " + id));

        if (request.name() != null) incentive.setName(request.name());
        if (request.description() != null) incentive.setDescription(request.description());
        if (request.type() != null) incentive.setType(request.type());
        if (request.target() != null) incentive.setTarget(request.target());
        if (request.bonusAmount() != null) incentive.setBonusAmount(request.bonusAmount());
        if (request.multiplier() != null) incentive.setMultiplier(request.multiplier());
        if (request.startDate() != null) incentive.setStartDate(request.startDate());
        if (request.endDate() != null) incentive.setEndDate(request.endDate());
        if (request.peakStartTime() != null) incentive.setPeakStartTime(request.peakStartTime());
        if (request.peakEndTime() != null) incentive.setPeakEndTime(request.peakEndTime());
        if (request.criteria() != null) incentive.setCriteria(request.criteria());
        if (request.maxParticipants() != null) incentive.setMaxParticipants(request.maxParticipants());

        return incentiveRepository.save(incentive);
    }

    // Admin: Deactivate incentive
    @Transactional
    public Incentive deactivateIncentive(Long id) {
        Incentive incentive = incentiveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incentive not found: " + id));
        incentive.setActive(false);
        return incentiveRepository.save(incentive);
    }

    // Admin: Get incentive statistics
    public IncentiveStatsResponse getIncentiveStats(Long incentiveId) {
        Incentive incentive = incentiveRepository.findById(incentiveId)
                .orElseThrow(() -> new RuntimeException("Incentive not found: " + incentiveId));

        Long participants = progressRepository.countParticipantsByIncentiveId(incentiveId);
        Long completed = progressRepository.countCompletedByIncentiveId(incentiveId);
        Long claimed = progressRepository.countClaimedByIncentiveId(incentiveId);
        BigDecimal totalPaid = progressRepository.sumBonusPaidByIncentiveId(incentiveId);

        return new IncentiveStatsResponse(
                incentiveId,
                incentive.getName(),
                participants,
                completed,
                claimed,
                totalPaid != null ? totalPaid : BigDecimal.ZERO,
                incentive.getBonusAmount().multiply(BigDecimal.valueOf(participants)),
                incentive.getActive(),
                incentive.getStartDate(),
                incentive.getEndDate()
        );
    }

    // Get all incentives (for admin)
    public List<Incentive> getAllIncentives() {
        return incentiveRepository.findAll();
    }

    // Check if current time is peak hour
    public boolean isPeakHour() {
        LocalTime now = LocalTime.now();
        // Morning peak: 8-10 AM
        boolean morningPeak = now.isAfter(LocalTime.of(8, 0)) && now.isBefore(LocalTime.of(10, 0));
        // Evening peak: 6-8 PM
        boolean eveningPeak = now.isAfter(LocalTime.of(18, 0)) && now.isBefore(LocalTime.of(20, 0));
        return morningPeak || eveningPeak;
    }

    // Event records
    public record IncentiveCompletedEvent(Long driverId, Long incentiveId, String incentiveName, BigDecimal bonusAmount) {}
    public record IncentiveClaimedEvent(Long driverId, Long incentiveId, String incentiveName, BigDecimal bonusAmount, LocalDateTime claimedAt) {}
    public record IncentiveCreatedEvent(Long incentiveId, String name, IncentiveType type, BigDecimal bonusAmount, LocalDate startDate, LocalDate endDate) {}

    // Stats response record
    public record IncentiveStatsResponse(
            Long incentiveId,
            String name,
            Long totalParticipants,
            Long completedCount,
            Long claimedCount,
            BigDecimal totalBonusPaid,
            BigDecimal potentialCost,
            Boolean isActive,
            LocalDate startDate,
            LocalDate endDate
    ) {}
}
