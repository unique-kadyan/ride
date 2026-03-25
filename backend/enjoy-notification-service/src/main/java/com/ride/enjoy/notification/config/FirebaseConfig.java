package com.ride.enjoy.notification.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;

import jakarta.annotation.PostConstruct;
import java.io.IOException;

@Configuration
public class FirebaseConfig {

    private static final Logger log = LoggerFactory.getLogger(FirebaseConfig.class);

    @Value("${firebase.credentials-path:}")
    private String credentialsPath;

    @Value("${firebase.project-id:}")
    private String projectId;

    @Value("${firebase.enabled:true}")
    private boolean firebaseEnabled;

    private final ResourceLoader resourceLoader;
    private boolean initialized = false;

    public FirebaseConfig(ResourceLoader resourceLoader) {
        this.resourceLoader = resourceLoader;
    }

    @PostConstruct
    public void initialize() {
        if (!firebaseEnabled) {
            log.info("Firebase is disabled via configuration (firebase.enabled=false). Push notifications will not be available.");
            return;
        }

        if (credentialsPath == null || credentialsPath.isBlank()) {
            log.warn("Firebase credentials path not configured. Push notifications will be disabled.");
            return;
        }

        try {
            if (FirebaseApp.getApps().isEmpty()) {
                Resource resource = resourceLoader.getResource(credentialsPath);

                if (resource.exists()) {
                    FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(GoogleCredentials.fromStream(resource.getInputStream()))
                        .setProjectId(projectId)
                        .build();

                    FirebaseApp.initializeApp(options);
                    initialized = true;
                    log.info("Firebase application initialized successfully");
                } else {
                    log.warn("Firebase credentials file not found at: {}. Push notifications will be disabled.", credentialsPath);
                }
            } else {
                initialized = true;
            }
        } catch (IOException e) {
            log.error("Failed to initialize Firebase: {}", e.getMessage());
        }
    }

    @Bean
    public FirebaseMessaging firebaseMessaging() {
        if (initialized && !FirebaseApp.getApps().isEmpty()) {
            return FirebaseMessaging.getInstance();
        }
        log.info("FirebaseMessaging bean not created - Firebase not initialized. Push notifications are disabled.");
        return null;
    }
}
