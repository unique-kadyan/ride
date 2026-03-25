package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.Incentive;
import com.ride.enjoy.driver.enums.IncentiveType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface IncentiveRepository extends JpaRepository<Incentive, Long> {

    List<Incentive> findByActiveTrue();

    @Query("SELECT i FROM Incentive i WHERE i.active = true " +
           "AND :today >= i.startDate AND :today <= i.endDate")
    List<Incentive> findActiveIncentives(@Param("today") LocalDate today);

    List<Incentive> findByType(IncentiveType type);

    @Query("SELECT i FROM Incentive i WHERE i.active = true " +
           "AND :today >= i.startDate AND :today <= i.endDate " +
           "AND (i.maxParticipants = 0 OR i.currentParticipants < i.maxParticipants)")
    List<Incentive> findAvailableIncentives(@Param("today") LocalDate today);

    @Query("SELECT i FROM Incentive i WHERE i.active = true " +
           "AND i.startDate <= :endDate AND i.endDate >= :startDate")
    List<Incentive> findIncentivesInDateRange(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(i) FROM Incentive i WHERE i.active = true " +
           "AND :today >= i.startDate AND :today <= i.endDate")
    Long countActiveIncentives(@Param("today") LocalDate today);
}
