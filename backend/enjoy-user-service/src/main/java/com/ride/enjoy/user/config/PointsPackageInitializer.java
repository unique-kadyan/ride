package com.ride.enjoy.user.config;

import com.ride.enjoy.user.entity.PointsPackage;
import com.ride.enjoy.user.repository.PointsPackageRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class PointsPackageInitializer implements CommandLineRunner {

    private final PointsPackageRepository repository;

    public PointsPackageInitializer(PointsPackageRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() == 0) {
            createPackage("Starter Pack", 100, new BigDecimal("79"), 10, "Get started with 110 points");
            createPackage("Value Pack", 500, new BigDecimal("349"), 75, "Best value! 575 points for just Rs 349");
            createPackage("Super Pack", 1000, new BigDecimal("649"), 200, "1200 points with 200 bonus!");
            createPackage("Mega Pack", 2500, new BigDecimal("1499"), 750, "Mega savings! 3250 points");
        }
    }

    private void createPackage(String name, int points, BigDecimal price, int bonus, String description) {
        PointsPackage pkg = new PointsPackage();
        pkg.setName(name);
        pkg.setPoints(points);
        pkg.setPrice(price);
        pkg.setBonusPoints(bonus);
        pkg.setDescription(description);
        repository.save(pkg);
    }
}
