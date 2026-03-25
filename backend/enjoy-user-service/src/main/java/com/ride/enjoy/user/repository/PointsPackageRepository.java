package com.ride.enjoy.user.repository;

import com.ride.enjoy.user.entity.PointsPackage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PointsPackageRepository extends JpaRepository<PointsPackage, Long> {
    List<PointsPackage> findByIsActiveTrueOrderByPriceAsc();
}
