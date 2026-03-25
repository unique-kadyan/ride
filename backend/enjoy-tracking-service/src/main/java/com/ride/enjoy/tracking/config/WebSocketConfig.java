package com.ride.enjoy.tracking.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Enable a simple in-memory message broker
        // Clients subscribe to /topic/* destinations to receive broadcasts
        // Clients subscribe to /user/queue/* for user-specific messages
        config.enableSimpleBroker("/topic", "/queue");

        // Messages from clients should be prefixed with /app
        config.setApplicationDestinationPrefixes("/app");

        // User-specific destinations prefix
        config.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // WebSocket endpoint for clients to connect
        registry.addEndpoint("/ws/tracking")
                .setAllowedOriginPatterns("*")
                .withSockJS();

        // Native WebSocket endpoint (without SockJS fallback)
        registry.addEndpoint("/ws/tracking")
                .setAllowedOriginPatterns("*");
    }
}
