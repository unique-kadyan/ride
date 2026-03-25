package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.DriverEarnings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverEarningsRepository extends JpaRepository<DriverEarnings, Long> {

    Optional<DriverEarnings> findByDriverIdAndEarningsDate(Long driverId, LocalDate date);

    List<DriverEarnings> findByDriverIdAndEarningsDateBetweenOrderByEarningsDateDesc(
            Long driverId, LocalDate startDate, LocalDate endDate);

    List<DriverEarnings> findByDriverIdOrderByEarningsDateDesc(Long driverId);

    @Query("SELECT COALESCE(SUM(e.netEarnings), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate = :date")
    BigDecimal getTodayNetEarnings(@Param("driverId") Long driverId, @Param("date") LocalDate date);

    @Query("SELECT COALESCE(SUM(e.netEarnings), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate BETWEEN :startDate AND :endDate")
    BigDecimal getNetEarningsBetweenDates(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.tips), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate BETWEEN :startDate AND :endDate")
    BigDecimal getTipsBetweenDates(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.commission), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate BETWEEN :startDate AND :endDate")
    BigDecimal getCommissionBetweenDates(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.incentiveBonus), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate BETWEEN :startDate AND :endDate")
    BigDecimal getIncentivesBetweenDates(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.ridesCompleted), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate BETWEEN :startDate AND :endDate")
    Integer getRidesCompletedBetweenDates(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.onlineMinutes), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate BETWEEN :startDate AND :endDate")
    Integer getOnlineMinutesBetweenDates(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.grossEarnings), 0) FROM DriverEarnings e " +
           "WHERE e.driverId = :driverId AND e.earningsDate BETWEEN :startDate AND :endDate")
    BigDecimal getGrossEarningsBetweenDates(
            @Param("driverId") Long driverId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}
