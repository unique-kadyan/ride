package com.ride.enjoy.matching.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    @Bean
    public NewTopic driverAssignmentsTopic() {
        return TopicBuilder.name("driver-assignments")
                .partitions(6)
                .replicas(1)
                .build();
    }
}
