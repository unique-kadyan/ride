package com.ride.enjoy.matching.consumer;

import com.ride.enjoy.common.event.RideRequestedEvent;
import com.ride.enjoy.matching.dto.MatchRequest;
import com.ride.enjoy.matching.dto.MatchResult;
import com.ride.enjoy.matching.service.MatchingService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class RideRequestConsumer {

    private final MatchingService matchingService;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public RideRequestConsumer(MatchingService matchingService,
                               KafkaTemplate<String, Object> kafkaTemplate) {
        this.matchingService = matchingService;
        this.kafkaTemplate = kafkaTemplate;
    }

    @KafkaListener(topics = "ride-requests", groupId = "matching-service")
    public void handleRideRequest(RideRequestedEvent event) {
        MatchRequest request = new MatchRequest(
                event.rideId(),
                event.pickup()[0],
                event.pickup()[1],
                event.vehicleType(),
                5.0
        );

        MatchResult result = matchingService.findMatchingDrivers(request);

        if (result.success() && !result.matchedDrivers().isEmpty()) {
            // Assign the best matching driver
            Long bestDriverId = result.matchedDrivers().get(0).driverId();
            matchingService.assignBestDriver(event.rideId(), bestDriverId);
        } else {
            // Notify that no driver was found
            kafkaTemplate.send("ride-events", "ride.no.driver",
                    new NoDriverEvent(event.rideId(), "No available drivers in the area"));
        }
    }

    public record NoDriverEvent(String rideId, String reason) {}
}
