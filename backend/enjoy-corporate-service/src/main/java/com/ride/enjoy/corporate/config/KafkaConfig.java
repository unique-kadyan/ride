package com.ride.enjoy.corporate.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    @Bean
    public NewTopic corporateEventsTopic() {
        return TopicBuilder.name("corporate-events")
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic corporateRidesTopic() {
        return TopicBuilder.name("corporate-rides")
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic corporateInvoicesTopic() {
        return TopicBuilder.name("corporate-invoices")
                .partitions(3)
                .replicas(1)
                .build();
    }
}
