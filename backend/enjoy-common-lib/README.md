# Enjoy Common Library

Shared DTOs, enums, events, and utilities for Enjoy Ride microservices.

## Overview

This library contains common components shared across all Enjoy Ride backend microservices:

- **DTOs**: Data Transfer Objects for API communication
- **Enums**: Shared enumerations (RideStatus, VehicleType, etc.)
- **Events**: Kafka event definitions for inter-service communication
- **Security**: Location validation and fraud detection utilities

## Installation

### Using GitHub Packages

Add to your `pom.xml`:

```xml
<dependency>
    <groupId>com.ride.enjoy</groupId>
    <artifactId>enjoy-common-lib</artifactId>
    <version>1.0.0-SNAPSHOT</version>
</dependency>
```

Configure GitHub Packages repository:

```xml
<repositories>
    <repository>
        <id>github</id>
        <url>https://maven.pkg.github.com/YOUR_ORG/enjoy-common-lib</url>
    </repository>
</repositories>
```

### Local Installation

```bash
mvn clean install
```

## Components

### DTOs
- `UserDTO` - User profile data
- `DriverDTO` - Driver profile data
- `RideDTO` - Ride information

### Enums
- `RideStatus` - Ride state machine states
- `RideEvent` - State machine events
- `UserStatus` - User account status
- `KycStatus` - KYC verification status
- `PaymentMethod` - Payment options
- `SubscriptionType` - Driver subscription plans
- `AvailabilityStatus` - Driver availability
- `VehicleType` - Vehicle categories

### Events
- `RideRequestedEvent` - Published when a ride is requested
- `RideAssignedEvent` - Published when a driver is assigned

### Security
- `LocationValidationService` - GPS spoofing detection
- `FraudSignal` - Fraud detection signal types

## Building

```bash
mvn clean package
```

## Publishing

```bash
mvn deploy
```

## Requirements

- Java 21
- Maven 3.9+
