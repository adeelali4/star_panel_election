# Star Panel Election - Docker Setup

## Quick Start

### Prerequisites
- Docker Desktop installed
- Docker Compose installed

### 1. Setup Environment
```bash
# Copy the example environment file
cp .env.docker.example .env

# Edit .env and update with your values (especially JWT_SECRET and passwords)
```

### 2. Build and Run
```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f app
docker-compose logs -f mysql
```

### 3. Initialize Database
```bash
# Run the initialization script
docker-compose exec app npm run init

# Seed voters (optional)
docker-compose exec app npm run seed-voters
```

### 4. Access Application
- API: http://localhost:3000
- Swagger Docs: http://localhost:3000/api-docs

Default credentials:
- Email: superadmin@master.com
- Password: superadmin

## Management Commands

### Stop Services
```bash
docker-compose down
```

### Stop and Remove Volumes (destroys data)
```bash
docker-compose down -v
```

### Restart Services
```bash
docker-compose restart
```

### View Running Containers
```bash
docker-compose ps
```

### Access Container Shell
```bash
# App container
docker-compose exec app sh

# MySQL container
docker-compose exec mysql bash
```

### Database Backup
```bash
docker-compose exec mysql mysqldump -u root -p star_panel_election > backup.sql
```

### Database Restore
```bash
docker-compose exec -T mysql mysql -u root -p star_panel_election < backup.sql
```

## Environment Variables

Key environment variables in `.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Application port | 3000 |
| DB_HOST | Database host | mysql |
| DB_PORT | Database port | 3306 |
| DB_USER | Database user | star_panel_user |
| DB_PASSWORD | Database password | starpassword |
| DB_NAME | Database name | star_panel_election |
| JWT_SECRET | JWT secret key | (required) |
| JWT_EXPIRES_IN | Token expiration | 7d |

## Troubleshooting

### Database Connection Issues
```bash
# Check if MySQL is healthy
docker-compose ps

# View MySQL logs
docker-compose logs mysql

# Restart MySQL
docker-compose restart mysql
```

### App Not Starting
```bash
# Check app logs
docker-compose logs app

# Restart app
docker-compose restart app
```

### Reset Everything
```bash
# Stop and remove everything
docker-compose down -v

# Rebuild and restart
docker-compose up -d --build
```

## Production Deployment

For production:
1. Update `.env` with strong passwords and JWT secret
2. Use environment-specific docker-compose files
3. Setup proper backup strategy
4. Configure reverse proxy (nginx)
5. Enable SSL/TLS
6. Setup monitoring and logging

## Volumes

- `mysql_data`: Persistent MySQL data
- `./uploads`: Application file uploads
- `./logs`: Application logs