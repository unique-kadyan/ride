package com.ride.enjoy.corporate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CorporateServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CorporateServiceApplication.class, args);
    }
}
