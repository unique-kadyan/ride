package com.ride.enjoy.driver.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    @Bean
    public NewTopic driverEventsTopic() {
        return TopicBuilder.name("driver-events")
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic driverLocationTopic() {
        return TopicBuilder.name("driver-location")
                .partitions(6)
                .replicas(1)
                .build();
    }
}
