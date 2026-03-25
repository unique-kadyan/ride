package com.ride.enjoy.corporate.repository;

import com.ride.enjoy.corporate.entity.CorporateEmployee;
import com.ride.enjoy.corporate.entity.CorporateEmployee.EmployeeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface CorporateEmployeeRepository extends JpaRepository<CorporateEmployee, Long> {

    List<CorporateEmployee> findByCorporateId(Long corporateId);

    List<CorporateEmployee> findByCorporateIdAndStatus(Long corporateId, EmployeeStatus status);

    Optional<CorporateEmployee> findByUserId(Long userId);

    Optional<CorporateEmployee> findByUserIdAndStatus(Long userId, EmployeeStatus status);

    Optional<CorporateEmployee> findByCorporateIdAndEmployeeId(Long corporateId, String employeeId);

    Optional<CorporateEmployee> findByCorporateIdAndUserId(Long corporateId, Long userId);

    boolean existsByUserIdAndCorporateId(Long userId, Long corporateId);

    int countByCorporateIdAndStatus(Long corporateId, EmployeeStatus status);

    @Modifying
    @Query("UPDATE CorporateEmployee e SET e.usedRideLimit = :amount WHERE e.id = :employeeId")
    void updateUsedRideLimit(@Param("employeeId") Long employeeId, @Param("amount") BigDecimal amount);

    @Modifying
    @Query("UPDATE CorporateEmployee e SET e.usedRideLimit = 0 WHERE e.corporateId = :corporateId")
    void resetMonthlyLimits(@Param("corporateId") Long corporateId);

    List<CorporateEmployee> findByCorporateIdOrderByNameAsc(Long corporateId);
}
