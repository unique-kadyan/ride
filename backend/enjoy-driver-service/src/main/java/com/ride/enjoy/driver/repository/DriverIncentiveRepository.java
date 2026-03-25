package com.ride.enjoy.driver.repository;

import com.ride.enjoy.driver.entity.DriverIncentive;
import com.ride.enjoy.driver.enums.IncentiveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DriverIncentiveRepository extends JpaRepository<DriverIncentive, Long> {

    List<DriverIncentive> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    List<DriverIncentive> findByDriverIdAndStatus(Long driverId, IncentiveStatus status);

    @Query("SELECT i FROM DriverIncentive i WHERE i.driverId = :driverId " +
           "AND i.status = 'ACTIVE' AND i.endDate >= :currentDate " +
           "ORDER BY i.endDate ASC")
    List<DriverIncentive> findActiveIncentives(
            @Param("driverId") Long driverId,
            @Param("currentDate") LocalDate currentDate);

    @Query("SELECT i FROM DriverIncentive i WHERE i.driverId = :driverId " +
           "AND i.status IN ('COMPLETED', 'CLAIMED') " +
           "ORDER BY i.completedAt DESC")
    List<DriverIncentive> findCompletedIncentives(@Param("driverId") Long driverId);

    @Query("SELECT i FROM DriverIncentive i WHERE i.driverId = :driverId " +
           "AND i.status = 'ACTIVE' AND i.endDate < :currentDate")
    List<DriverIncentive> findExpiredActiveIncentives(
            @Param("driverId") Long driverId,
            @Param("currentDate") LocalDate currentDate);

    @Query("SELECT COUNT(i) FROM DriverIncentive i WHERE i.driverId = :driverId " +
           "AND i.status = 'COMPLETED'")
    Long countUnclaimedIncentives(@Param("driverId") Long driverId);
}
