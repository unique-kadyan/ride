package com.ride.enjoy.tracking.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.security.authorization.AuthorizationManager;
import org.springframework.security.config.annotation.web.socket.EnableWebSocketSecurity;
import org.springframework.security.messaging.access.intercept.MessageMatcherDelegatingAuthorizationManager;

@Configuration
@EnableWebSocketSecurity
public class WebSocketSecurityConfig {

    @Bean
    public AuthorizationManager<Message<?>> messageAuthorizationManager(
            MessageMatcherDelegatingAuthorizationManager.Builder messages) {
        messages
            // Allow anyone to connect to the WebSocket endpoint
            .nullDestMatcher().permitAll()
            // Allow subscription to ride tracking topics
            .simpSubscribeDestMatchers("/topic/ride/**").authenticated()
            .simpSubscribeDestMatchers("/topic/driver/**").authenticated()
            .simpSubscribeDestMatchers("/user/queue/**").authenticated()
            // Allow sending location updates
            .simpMessageDestMatchers("/app/location/**").authenticated()
            .simpMessageDestMatchers("/app/tracking/**").authenticated()
            // Deny all other messages
            .anyMessage().authenticated();

        return messages.build();
    }
}
