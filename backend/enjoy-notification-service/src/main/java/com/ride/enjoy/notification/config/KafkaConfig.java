package com.ride.enjoy.notification.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    @Bean
    public NewTopic notificationsTopic() {
        return TopicBuilder.name("notifications")
                .partitions(6)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic notificationResultsTopic() {
        return TopicBuilder.name("notification-results")
                .partitions(3)
                .replicas(1)
                .build();
    }
}
