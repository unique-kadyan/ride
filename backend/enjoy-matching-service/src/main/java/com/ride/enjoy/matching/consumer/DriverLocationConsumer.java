package com.ride.enjoy.matching.consumer;

import com.ride.enjoy.matching.service.DriverLocationService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DriverLocationConsumer {

    private final DriverLocationService locationService;

    public DriverLocationConsumer(DriverLocationService locationService) {
        this.locationService = locationService;
    }

    @KafkaListener(topics = "driver-location", groupId = "matching-service")
    public void handleDriverLocation(DriverLocationEvent event) {
        locationService.updateDriverLocation(
                event.driverId(),
                event.latitude(),
                event.longitude(),
                event.rating(),
                event.totalRides(),
                event.vehicleType()
        );
    }

    public record DriverLocationEvent(
            Long driverId,
            Double latitude,
            Double longitude,
            Double rating,
            Integer totalRides,
            String vehicleType,
            LocalDateTime timestamp
    ) {}
}
