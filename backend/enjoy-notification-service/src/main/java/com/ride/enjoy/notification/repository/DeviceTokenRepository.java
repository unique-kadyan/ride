package com.ride.enjoy.notification.repository;

import com.ride.enjoy.notification.entity.DeviceToken;
import com.ride.enjoy.notification.enums.Platform;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DeviceTokenRepository extends JpaRepository<DeviceToken, Long> {

    List<DeviceToken> findByUserIdAndActiveTrue(Long userId);

    Optional<DeviceToken> findByToken(String token);

    Optional<DeviceToken> findByUserIdAndToken(Long userId, String token);

    List<DeviceToken> findByUserIdAndPlatformAndActiveTrue(Long userId, Platform platform);

    @Modifying
    @Query("UPDATE DeviceToken d SET d.active = false WHERE d.userId = :userId")
    int deactivateAllByUserId(@Param("userId") Long userId);

    @Modifying
    @Query("UPDATE DeviceToken d SET d.active = false WHERE d.token = :token")
    int deactivateByToken(@Param("token") String token);

    @Modifying
    @Query("UPDATE DeviceToken d SET d.lastUsedAt = :lastUsedAt WHERE d.id = :id")
    int updateLastUsedAt(@Param("id") Long id, @Param("lastUsedAt") LocalDateTime lastUsedAt);

    @Query("SELECT d FROM DeviceToken d WHERE d.active = true")
    List<DeviceToken> findAllActiveTokens();

    @Query("SELECT COUNT(d) FROM DeviceToken d WHERE d.active = true")
    long countActiveTokens();

    @Query("SELECT d.platform, COUNT(d) FROM DeviceToken d WHERE d.active = true GROUP BY d.platform")
    List<Object[]> countActiveTokensByPlatform();

    boolean existsByUserIdAndToken(Long userId, String token);
}
