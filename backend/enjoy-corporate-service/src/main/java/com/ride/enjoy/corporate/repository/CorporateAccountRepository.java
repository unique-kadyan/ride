package com.ride.enjoy.corporate.repository;

import com.ride.enjoy.corporate.entity.CorporateAccount;
import com.ride.enjoy.corporate.entity.CorporateAccount.CorporateStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CorporateAccountRepository extends JpaRepository<CorporateAccount, Long> {

    Optional<CorporateAccount> findByGstin(String gstin);

    List<CorporateAccount> findByStatus(CorporateStatus status);

    List<CorporateAccount> findByCompanyNameContainingIgnoreCase(String companyName);

    boolean existsByGstin(String gstin);

    List<CorporateAccount> findAllByOrderByCreatedAtDesc();
}
