package com.ride.enjoy.booking.entity;

import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "rental_bookings")
public class RentalBooking {

    public enum RentalStatus {
        REQUESTED,
        SEARCHING_DRIVER,
        DRIVER_ASSIGNED,
        DRIVER_ARRIVED,
        IN_PROGRESS,
        COMPLETED,
        CANCELLED_BY_USER,
        CANCELLED_BY_DRIVER,
        NO_DRIVER_FOUND
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    private Long driverId;

    @Column(nullable = false)
    private Long packageId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleType vehicleType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RentalStatus status = RentalStatus.REQUESTED;

    @Column(nullable = false)
    private Double pickupLatitude;

    @Column(nullable = false)
    private Double pickupLongitude;

    @Column(nullable = false)
    private String pickupAddress;

    @Column(nullable = false)
    private LocalDateTime scheduledStartTime;

    private LocalDateTime actualStartTime;

    private LocalDateTime scheduledEndTime;

    private LocalDateTime actualEndTime;

    @Column(nullable = false)
    private Integer includedHours;

    @Column(nullable = false)
    private Integer includedKms;

    private Integer actualHours = 0;

    private BigDecimal actualKms = BigDecimal.ZERO;

    @Column(nullable = false)
    private BigDecimal basePrice;

    private BigDecimal extraCharges = BigDecimal.ZERO;

    private BigDecimal totalFare;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    private String promoCode;

    private BigDecimal discount = BigDecimal.ZERO;

    private String cancellationReason;

    private Integer userRating;

    private Integer driverRating;

    private String userFeedback;

    private String driverFeedback;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime driverAssignedAt;

    private LocalDateTime driverArrivedAt;

    private LocalDateTime cancelledAt;

    @OneToMany(mappedBy = "rentalBooking", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RentalExtension> extensions = new ArrayList<>();

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public Long getPackageId() { return packageId; }
    public void setPackageId(Long packageId) { this.packageId = packageId; }

    public VehicleType getVehicleType() { return vehicleType; }
    public void setVehicleType(VehicleType vehicleType) { this.vehicleType = vehicleType; }

    public RentalStatus getStatus() { return status; }
    public void setStatus(RentalStatus status) { this.status = status; }

    public Double getPickupLatitude() { return pickupLatitude; }
    public void setPickupLatitude(Double pickupLatitude) { this.pickupLatitude = pickupLatitude; }

    public Double getPickupLongitude() { return pickupLongitude; }
    public void setPickupLongitude(Double pickupLongitude) { this.pickupLongitude = pickupLongitude; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public LocalDateTime getScheduledStartTime() { return scheduledStartTime; }
    public void setScheduledStartTime(LocalDateTime scheduledStartTime) { this.scheduledStartTime = scheduledStartTime; }

    public LocalDateTime getActualStartTime() { return actualStartTime; }
    public void setActualStartTime(LocalDateTime actualStartTime) { this.actualStartTime = actualStartTime; }

    public LocalDateTime getScheduledEndTime() { return scheduledEndTime; }
    public void setScheduledEndTime(LocalDateTime scheduledEndTime) { this.scheduledEndTime = scheduledEndTime; }

    public LocalDateTime getActualEndTime() { return actualEndTime; }
    public void setActualEndTime(LocalDateTime actualEndTime) { this.actualEndTime = actualEndTime; }

    public Integer getIncludedHours() { return includedHours; }
    public void setIncludedHours(Integer includedHours) { this.includedHours = includedHours; }

    public Integer getIncludedKms() { return includedKms; }
    public void setIncludedKms(Integer includedKms) { this.includedKms = includedKms; }

    public Integer getActualHours() { return actualHours; }
    public void setActualHours(Integer actualHours) { this.actualHours = actualHours; }

    public BigDecimal getActualKms() { return actualKms; }
    public void setActualKms(BigDecimal actualKms) { this.actualKms = actualKms; }

    public BigDecimal getBasePrice() { return basePrice; }
    public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }

    public BigDecimal getExtraCharges() { return extraCharges; }
    public void setExtraCharges(BigDecimal extraCharges) { this.extraCharges = extraCharges; }

    public BigDecimal getTotalFare() { return totalFare; }
    public void setTotalFare(BigDecimal totalFare) { this.totalFare = totalFare; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPromoCode() { return promoCode; }
    public void setPromoCode(String promoCode) { this.promoCode = promoCode; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }

    public Integer getUserRating() { return userRating; }
    public void setUserRating(Integer userRating) { this.userRating = userRating; }

    public Integer getDriverRating() { return driverRating; }
    public void setDriverRating(Integer driverRating) { this.driverRating = driverRating; }

    public String getUserFeedback() { return userFeedback; }
    public void setUserFeedback(String userFeedback) { this.userFeedback = userFeedback; }

    public String getDriverFeedback() { return driverFeedback; }
    public void setDriverFeedback(String driverFeedback) { this.driverFeedback = driverFeedback; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getDriverAssignedAt() { return driverAssignedAt; }
    public void setDriverAssignedAt(LocalDateTime driverAssignedAt) { this.driverAssignedAt = driverAssignedAt; }

    public LocalDateTime getDriverArrivedAt() { return driverArrivedAt; }
    public void setDriverArrivedAt(LocalDateTime driverArrivedAt) { this.driverArrivedAt = driverArrivedAt; }

    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    public List<RentalExtension> getExtensions() { return extensions; }
    public void setExtensions(List<RentalExtension> extensions) { this.extensions = extensions; }

    public void addExtension(RentalExtension extension) {
        extensions.add(extension);
        extension.setRentalBooking(this);
    }

    // Helper methods
    public int getTotalIncludedHours() {
        int total = includedHours;
        for (RentalExtension ext : extensions) {
            if (ext.getAdditionalHours() != null) {
                total += ext.getAdditionalHours();
            }
        }
        return total;
    }

    public int getTotalIncludedKms() {
        int total = includedKms;
        for (RentalExtension ext : extensions) {
            if (ext.getAdditionalKms() != null) {
                total += ext.getAdditionalKms();
            }
        }
        return total;
    }
}
