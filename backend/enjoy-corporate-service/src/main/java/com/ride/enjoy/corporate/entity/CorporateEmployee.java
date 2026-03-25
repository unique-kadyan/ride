package com.ride.enjoy.corporate.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "corporate_employees", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"corporate_id", "user_id"}),
    @UniqueConstraint(columnNames = {"corporate_id", "employee_id"})
})
public class CorporateEmployee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "corporate_id", nullable = false)
    private Long corporateId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "employee_id", nullable = false)
    private String employeeId;

    private String email;

    private String name;

    private String department;

    private String designation;

    @Column(nullable = false)
    private BigDecimal monthlyRideLimit = BigDecimal.ZERO;

    @Column(nullable = false)
    private BigDecimal usedRideLimit = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EmployeeStatus status = EmployeeStatus.ACTIVE;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    private LocalDateTime lastRideAt;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCorporateId() { return corporateId; }
    public void setCorporateId(Long corporateId) { this.corporateId = corporateId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public BigDecimal getMonthlyRideLimit() { return monthlyRideLimit; }
    public void setMonthlyRideLimit(BigDecimal monthlyRideLimit) { this.monthlyRideLimit = monthlyRideLimit; }

    public BigDecimal getUsedRideLimit() { return usedRideLimit; }
    public void setUsedRideLimit(BigDecimal usedRideLimit) { this.usedRideLimit = usedRideLimit; }

    public EmployeeStatus getStatus() { return status; }
    public void setStatus(EmployeeStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getLastRideAt() { return lastRideAt; }
    public void setLastRideAt(LocalDateTime lastRideAt) { this.lastRideAt = lastRideAt; }

    public BigDecimal getAvailableLimit() {
        return monthlyRideLimit.subtract(usedRideLimit);
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum EmployeeStatus {
        ACTIVE,
        INACTIVE,
        SUSPENDED
    }
}
