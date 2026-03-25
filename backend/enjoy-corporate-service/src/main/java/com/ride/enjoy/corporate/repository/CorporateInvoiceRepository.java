package com.ride.enjoy.corporate.repository;

import com.ride.enjoy.corporate.entity.CorporateInvoice;
import com.ride.enjoy.corporate.entity.CorporateInvoice.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

@Repository
public interface CorporateInvoiceRepository extends JpaRepository<CorporateInvoice, Long> {

    List<CorporateInvoice> findByCorporateIdOrderByBillingMonthDesc(Long corporateId);

    Optional<CorporateInvoice> findByCorporateIdAndBillingMonth(Long corporateId, YearMonth billingMonth);

    List<CorporateInvoice> findByStatus(InvoiceStatus status);

    List<CorporateInvoice> findByBillingMonth(YearMonth billingMonth);

    Optional<CorporateInvoice> findByInvoiceNumber(String invoiceNumber);

    @Query("SELECT i FROM CorporateInvoice i WHERE i.status = 'SENT' AND i.dueDate < CURRENT_TIMESTAMP")
    List<CorporateInvoice> findOverdueInvoices();

    @Query("SELECT SUM(i.netAmount) FROM CorporateInvoice i WHERE i.corporateId = :corporateId AND i.status = 'PAID'")
    java.math.BigDecimal getTotalPaidAmount(@Param("corporateId") Long corporateId);

    List<CorporateInvoice> findByCorporateIdAndStatus(Long corporateId, InvoiceStatus status);
}
