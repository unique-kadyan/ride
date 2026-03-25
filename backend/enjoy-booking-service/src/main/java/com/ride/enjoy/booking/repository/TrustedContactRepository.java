package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.TrustedContact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrustedContactRepository extends JpaRepository<TrustedContact, Long> {

    List<TrustedContact> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<TrustedContact> findByUserIdAndAutoShareTripsTrue(Long userId);

    List<TrustedContact> findByUserIdAndNotifyOnSOSTrue(Long userId);

    boolean existsByUserIdAndPhone(Long userId, String phone);

    long countByUserId(Long userId);
}
