package com.ride.enjoy.user.kafka;

import com.ride.enjoy.user.service.LoyaltyService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class RideCompletionConsumer {

    private static final Logger log = LoggerFactory.getLogger(RideCompletionConsumer.class);

    private final LoyaltyService loyaltyService;

    public RideCompletionConsumer(LoyaltyService loyaltyService) {
        this.loyaltyService = loyaltyService;
    }

    /**
     * Listen for ride completion events to auto-award loyalty points.
     */
    @KafkaListener(
        topics = "${kafka.topics.ride-events:ride-events}",
        groupId = "user-loyalty-service"
    )
    public void consumeRideEvent(RideCompletedEvent event) {
        if (!"RIDE_COMPLETED".equals(event.eventType())) {
            return;
        }

        log.info("Ride completed for user {}, ride {}, fare {}, poolRide={}",
                event.userId(), event.rideId(), event.actualFare(), event.poolRide());

        try {
            double fare = event.actualFare() != null ? event.actualFare() : 0;
            if (fare > 0) {
                loyaltyService.earnPoints(event.userId(), event.rideId(), fare, event.poolRide());
            }
        } catch (Exception e) {
            log.error("Failed to award loyalty points for ride {}: {}", event.rideId(), e.getMessage(), e);
        }
    }

    /**
     * Listen for pool ride completion events to award creator bonus points.
     * When a user shares their cab and co-passengers complete the ride,
     * the pool creator gets bonus points credited to their account.
     */
    @KafkaListener(
        topics = "${kafka.topics.pool-ride-events:pool-ride-events}",
        groupId = "user-loyalty-service"
    )
    public void consumePoolEvent(PoolCompletedEvent event) {
        if (event.creatorUserId() == null || event.coPassengerCount() <= 0) {
            return;
        }

        log.info("Pool {} completed. Awarding creator bonus to user {} for {} co-passengers",
                event.poolId(), event.creatorUserId(), event.coPassengerCount());

        try {
            loyaltyService.earnPoolCreatorBonus(
                    event.creatorUserId(),
                    event.creatorRideId(),
                    event.coPassengerCount()
            );
        } catch (Exception e) {
            log.error("Failed to award pool creator bonus for pool {}: {}", event.poolId(), e.getMessage(), e);
        }
    }

    public record RideCompletedEvent(
        Long rideId,
        Long userId,
        Double actualFare,
        boolean poolRide,
        String eventType
    ) {}

    public record PoolCompletedEvent(
        Long poolId,
        Long creatorUserId,
        int coPassengerCount,
        Long creatorRideId
    ) {}
}
