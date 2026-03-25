package com.ride.enjoy.user.config;

import com.ride.enjoy.user.entity.LoyaltyReward;
import com.ride.enjoy.user.enums.DiscountType;
import com.ride.enjoy.user.enums.LoyaltyTier;
import com.ride.enjoy.user.repository.LoyaltyRewardRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
public class LoyaltyDataInitializer {

    @Bean
    @Profile("dev")
    public CommandLineRunner initializeLoyaltyRewards(LoyaltyRewardRepository rewardRepository) {
        return args -> {
            if (rewardRepository.count() == 0) {
                // Reward 1: 100 points = Rs 20 off
                LoyaltyReward reward1 = new LoyaltyReward();
                reward1.setName("Rs 20 Off");
                reward1.setDescription("Get Rs 20 off on your next ride");
                reward1.setPointsCost(100);
                reward1.setDiscountType(DiscountType.FLAT);
                reward1.setDiscountValue(20.0);
                reward1.setValidDays(30);
                reward1.setMinimumTier(null);
                reward1.setTermsAndConditions("Valid on rides above Rs 50. Cannot be combined with other offers.");
                rewardRepository.save(reward1);

                // Reward 2: 250 points = Rs 50 off
                LoyaltyReward reward2 = new LoyaltyReward();
                reward2.setName("Rs 50 Off");
                reward2.setDescription("Get Rs 50 off on your next ride");
                reward2.setPointsCost(250);
                reward2.setDiscountType(DiscountType.FLAT);
                reward2.setDiscountValue(50.0);
                reward2.setValidDays(30);
                reward2.setMinimumTier(null);
                reward2.setTermsAndConditions("Valid on rides above Rs 100. Cannot be combined with other offers.");
                rewardRepository.save(reward2);

                // Reward 3: 500 points = Free ride up to Rs 200
                LoyaltyReward reward3 = new LoyaltyReward();
                reward3.setName("Free Ride");
                reward3.setDescription("Free ride up to Rs 200");
                reward3.setPointsCost(500);
                reward3.setDiscountType(DiscountType.FREE_RIDE);
                reward3.setDiscountValue(100.0);
                reward3.setMaxDiscountValue(200.0);
                reward3.setValidDays(15);
                reward3.setMinimumTier(LoyaltyTier.SILVER);
                reward3.setTermsAndConditions("Maximum discount of Rs 200. Valid on all ride types.");
                rewardRepository.save(reward3);

                // Reward 4: 1000 points = Airport transfer discount
                LoyaltyReward reward4 = new LoyaltyReward();
                reward4.setName("Airport Transfer Discount");
                reward4.setDescription("25% off on airport transfers");
                reward4.setPointsCost(1000);
                reward4.setDiscountType(DiscountType.PERCENTAGE);
                reward4.setDiscountValue(25.0);
                reward4.setMaxDiscountValue(500.0);
                reward4.setValidDays(60);
                reward4.setMinimumTier(LoyaltyTier.GOLD);
                reward4.setTermsAndConditions("Valid only for airport pickup/drop rides. Maximum discount of Rs 500.");
                rewardRepository.save(reward4);

                // Reward 5: 150 points = 10% off
                LoyaltyReward reward5 = new LoyaltyReward();
                reward5.setName("10% Off");
                reward5.setDescription("Get 10% off on your next ride");
                reward5.setPointsCost(150);
                reward5.setDiscountType(DiscountType.PERCENTAGE);
                reward5.setDiscountValue(10.0);
                reward5.setMaxDiscountValue(100.0);
                reward5.setValidDays(30);
                reward5.setMinimumTier(null);
                reward5.setTermsAndConditions("Maximum discount of Rs 100. Valid on all ride types.");
                rewardRepository.save(reward5);

                // Reward 6: 2000 points = Premium upgrade
                LoyaltyReward reward6 = new LoyaltyReward();
                reward6.setName("Premium Upgrade");
                reward6.setDescription("Free upgrade to Premium vehicle");
                reward6.setPointsCost(2000);
                reward6.setDiscountType(DiscountType.FLAT);
                reward6.setDiscountValue(0.0);
                reward6.setValidDays(30);
                reward6.setMinimumTier(LoyaltyTier.PLATINUM);
                reward6.setTermsAndConditions("Upgrade from Sedan to Premium at no extra cost. Subject to availability.");
                rewardRepository.save(reward6);

                System.out.println("Loyalty rewards initialized successfully!");
            }
        };
    }
}
