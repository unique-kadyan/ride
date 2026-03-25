package com.ride.enjoy.tracking.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Allow WebSocket endpoints
                .requestMatchers("/ws/**").permitAll()
                // Allow actuator health endpoints
                .requestMatchers("/actuator/health/**").permitAll()
                // Require authentication for API endpoints
                .requestMatchers("/api/**").authenticated()
                .anyRequest().authenticated()
            );

        return http.build();
    }
}
