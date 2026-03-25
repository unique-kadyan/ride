package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.FareSplitParticipant;
import com.ride.enjoy.booking.enums.ParticipantStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface FareSplitParticipantRepository extends JpaRepository<FareSplitParticipant, Long> {

    List<FareSplitParticipant> findByFareSplitId(Long fareSplitId);

    Optional<FareSplitParticipant> findByFareSplitIdAndUserId(Long fareSplitId, Long userId);

    Optional<FareSplitParticipant> findByFareSplitIdAndPhone(Long fareSplitId, String phone);

    Optional<FareSplitParticipant> findByPaymentToken(String paymentToken);

    List<FareSplitParticipant> findByUserIdAndStatus(Long userId, ParticipantStatus status);

    List<FareSplitParticipant> findByPhoneAndStatus(String phone, ParticipantStatus status);

    @Query("SELECT p FROM FareSplitParticipant p " +
           "WHERE p.status = 'ACCEPTED' AND p.paidAt IS NULL " +
           "AND (p.reminderSentAt IS NULL OR p.reminderSentAt < :threshold) " +
           "AND p.reminderCount < :maxReminders")
    List<FareSplitParticipant> findParticipantsNeedingReminder(
            LocalDateTime threshold,
            int maxReminders
    );

    @Query("SELECT COUNT(p) FROM FareSplitParticipant p " +
           "WHERE p.fareSplit.id = :splitId AND p.status = :status")
    long countByFareSplitIdAndStatus(Long splitId, ParticipantStatus status);

    @Query("SELECT p FROM FareSplitParticipant p " +
           "WHERE p.userId = :userId " +
           "ORDER BY p.invitedAt DESC")
    List<FareSplitParticipant> findByUserIdOrderByInvitedAtDesc(Long userId);
}
