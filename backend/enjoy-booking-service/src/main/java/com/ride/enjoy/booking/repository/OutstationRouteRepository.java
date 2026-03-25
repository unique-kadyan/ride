package com.ride.enjoy.booking.repository;

import com.ride.enjoy.booking.entity.OutstationRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OutstationRouteRepository extends JpaRepository<OutstationRoute, Long> {

    List<OutstationRoute> findByActiveTrue();

    List<OutstationRoute> findByPopularTrueAndActiveTrue();

    List<OutstationRoute> findByFromCityIgnoreCaseAndActiveTrue(String fromCity);

    Optional<OutstationRoute> findByFromCityIgnoreCaseAndToCityIgnoreCaseAndActiveTrue(String fromCity, String toCity);

    @Query("SELECT r FROM OutstationRoute r WHERE r.active = true AND " +
           "(LOWER(r.fromCity) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(r.toCity) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<OutstationRoute> searchRoutes(@Param("query") String query);

    @Query("SELECT DISTINCT r.fromCity FROM OutstationRoute r WHERE r.active = true ORDER BY r.fromCity")
    List<String> findDistinctFromCities();

    @Query("SELECT DISTINCT r.toCity FROM OutstationRoute r WHERE r.active = true ORDER BY r.toCity")
    List<String> findDistinctToCities();
}
