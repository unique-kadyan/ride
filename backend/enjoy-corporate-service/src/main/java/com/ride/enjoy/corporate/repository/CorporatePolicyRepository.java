package com.ride.enjoy.corporate.repository;

import com.ride.enjoy.corporate.entity.CorporatePolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CorporatePolicyRepository extends JpaRepository<CorporatePolicy, Long> {

    Optional<CorporatePolicy> findByCorporateId(Long corporateId);

    boolean existsByCorporateId(Long corporateId);
}
