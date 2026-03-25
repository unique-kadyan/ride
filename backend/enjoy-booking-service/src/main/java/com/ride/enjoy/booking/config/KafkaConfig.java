package com.ride.enjoy.booking.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    @Bean
    public NewTopic rideRequestsTopic() {
        return TopicBuilder.name("ride-requests")
                .partitions(6)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic rideEventsTopic() {
        return TopicBuilder.name("ride-events")
                .partitions(6)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic ratingEventsTopic() {
        return TopicBuilder.name("rating-events")
                .partitions(3)
                .replicas(1)
                .build();
    }
}
