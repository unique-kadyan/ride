# Enjoy Infrastructure

Docker Compose configuration for Enjoy Ride platform infrastructure services.

## Services

| Service | Port | Description |
|---------|------|-------------|
| PostgreSQL | 5432 | Primary database (PostGIS enabled) |
| Redis | 6379 | Cache and session storage |
| Kafka | 9092 | Message queue for event-driven architecture |
| Zookeeper | 2181 | Kafka coordination |
| Kafka UI | 8090 | Web UI for Kafka management (dev only) |

## Quick Start

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## Database Connection

```
Host: localhost
Port: 5432
Database: enjoydb
Username: enjoyuser
Password: secret
```

## Redis Connection

```
Host: localhost
Port: 6379
```

## Kafka Connection

```
Bootstrap Servers: localhost:9092
```

## Access Kafka UI

Open http://localhost:8090 in your browser.

## Environment Variables

Create a `.env` file to override default values:

```env
POSTGRES_DB=enjoydb
POSTGRES_USER=enjoyuser
POSTGRES_PASSWORD=your_secure_password
```
