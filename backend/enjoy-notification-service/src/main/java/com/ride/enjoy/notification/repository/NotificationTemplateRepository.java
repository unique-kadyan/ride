package com.ride.enjoy.notification.repository;

import com.ride.enjoy.notification.entity.NotificationTemplate;
import com.ride.enjoy.notification.enums.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NotificationTemplateRepository extends JpaRepository<NotificationTemplate, Long> {

    Optional<NotificationTemplate> findByType(NotificationType type);

    boolean existsByType(NotificationType type);
}
