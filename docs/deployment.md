# Deployment Guide

This guide covers various deployment options for MermaidMagic, from development to production environments.

## Deployment Options

### 🚀 Quick Deploy (Recommended)

#### Vercel (Frontend + Serverless Functions)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy:**
```bash
vercel --prod
```

3. **Environment Variables:**
Set these in your Vercel dashboard:
```env
DATABASE_URL=your_postgresql_connection_string
OPENAI_API_KEY=your_openai_api_key
NODE_ENV=production
```

#### Railway (Full Stack)

1. **Connect Repository:**
   - Go to [Railway](https://railway.app)
   - Connect your GitHub repository
   - Select MermaidMagic

2. **Environment Variables:**
```env
DATABASE_URL=${{PostgreSQL.DATABASE_URL}}
OPENAI_API_KEY=your_openai_api_key
NODE_ENV=production
PORT=${{PORT}}
```

3. **Deploy:**
   - Railway automatically detects and deploys your app
   - Database is provisioned automatically

### 🐳 Docker Deployment

#### Single Container

**Dockerfile:**
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:18-alpine AS runtime

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

WORKDIR /app
COPY --from=builder --chown=nextjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json

USER nextjs

EXPOSE 3000
ENV PORT 3000

CMD ["npm", "start"]
```

#### Docker Compose (Full Stack)

**docker-compose.prod.yml:**
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/mermaidmagic
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - NODE_ENV=production
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: mermaidmagic
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
```

#### Deploy with Docker Compose

```bash
# Production deployment
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Scale the app
docker-compose -f docker-compose.prod.yml up -d --scale app=3
```

### ☁️ Cloud Deployment

#### AWS ECS

**task-definition.json:**
```json
{
  "family": "mermaidmagic",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "mermaidmagic",
      "image": "your-account.dkr.ecr.region.amazonaws.com/mermaidmagic:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:mermaidmagic/database-url"
        },
        {
          "name": "OPENAI_API_KEY",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:mermaidmagic/openai-key"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/mermaidmagic",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

#### Google Cloud Run

**cloudbuild.yaml:**
```yaml
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/mermaidmagic', '.']
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/mermaidmagic']
  - name: 'gcr.io/cloud-builders/gcloud'
    args:
      - 'run'
      - 'deploy'
      - 'mermaidmagic'
      - '--image'
      - 'gcr.io/$PROJECT_ID/mermaidmagic'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--allow-unauthenticated'
      - '--set-env-vars'
      - 'NODE_ENV=production'
      - '--set-secrets'
      - 'DATABASE_URL=DATABASE_URL:latest,OPENAI_API_KEY=OPENAI_API_KEY:latest'
```

Deploy:
```bash
gcloud builds submit --config cloudbuild.yaml
```

### 🔧 Traditional VPS Deployment

#### Ubuntu Server Setup

1. **Server Preparation:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2 for process management
sudo npm install -g pm2
```

2. **Database Setup:**
```bash
# Create database user
sudo -u postgres createuser --interactive
sudo -u postgres createdb mermaidmagic

# Set password
sudo -u postgres psql -c "ALTER USER mermaidmagic PASSWORD 'your-password';"
```

3. **Application Setup:**
```bash
# Clone repository
git clone https://github.com/username/mermaidmagic.git
cd mermaidmagic

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Start with PM2
pm2 start npm --name "mermaidmagic" -- start
pm2 save
pm2 startup
```

4. **Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

5. **SSL with Let's Encrypt:**
```bash
# Install Certbot
sudo apt install snapd
sudo snap install core; sudo snap refresh core
sudo snap install --classic certbot

# Generate certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Environment Configuration

### Production Environment Variables

```env
# Application
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# AI Service
OPENAI_API_KEY=your-openai-api-key

# Security
SESSION_SECRET=your-long-random-session-secret
CORS_ORIGIN=https://your-domain.com

# Monitoring
SENTRY_DSN=your-sentry-dsn
LOG_LEVEL=info

# Performance
MAX_CONNECTIONS=20
CONNECTION_TIMEOUT=2000
```

### Database Configuration

#### PostgreSQL Optimization

**postgresql.conf:**
```conf
# Memory
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB

# Connections
max_connections = 100
superuser_reserved_connections = 3

# Logging
log_min_duration_statement = 1000
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
```

#### Connection Pooling

**pool.ts:**
```typescript
import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
})

export default pool
```

## Monitoring & Logging

### Application Monitoring

#### PM2 Monitoring
```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs mermaidmagic

# Restart app
pm2 restart mermaidmagic

# Reload with zero downtime
pm2 reload mermaidmagic
```

#### Health Check Endpoint

**health-check.ts:**
```typescript
app.get('/health', async (req, res) => {
  try {
    // Check database
    await pool.query('SELECT 1')
    
    // Check OpenAI API
    const aiResponse = await openai.models.list()
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'up',
        ai: 'up'
      }
    })
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    })
  }
})
```

### Log Management

#### Winston Configuration

```typescript
import winston from 'winston'

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
})

export default logger
```

## Security

### Security Headers

```typescript
import helmet from 'helmet'

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}))
```

### Rate Limiting

```typescript
import rateLimit from 'express-rate-limit'

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
})

app.use('/api/', limiter)
```

## Performance Optimization

### Caching Strategy

#### Redis Cache
```typescript
import Redis from 'ioredis'

const redis = new Redis(process.env.REDIS_URL)

// Cache middleware
const cache = (duration: number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const key = `cache:${req.originalUrl}`
    const cached = await redis.get(key)
    
    if (cached) {
      return res.json(JSON.parse(cached))
    }
    
    const originalSend = res.json
    res.json = function(data) {
      redis.setex(key, duration, JSON.stringify(data))
      return originalSend.call(this, data)
    }
    
    next()
  }
}

// Usage
app.get('/api/diagrams', cache(300), getDiagrams)
```

### CDN Setup

#### CloudFlare Configuration

1. **DNS Setup:**
   - Point your domain to CloudFlare
   - Configure DNS records

2. **Performance Settings:**
   - Enable Auto Minify (CSS, JS, HTML)
   - Enable Brotli compression
   - Set caching rules for static assets

3. **Security Settings:**
   - Enable DDoS protection
   - Configure firewall rules
   - Enable SSL/TLS encryption

## Backup & Recovery

### Database Backup

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
DB_NAME="mermaidmagic"

# Create backup
pg_dump $DATABASE_URL > "$BACKUP_DIR/backup_$DATE.sql"

# Compress backup
gzip "$BACKUP_DIR/backup_$DATE.sql"

# Remove backups older than 7 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

### Automated Backups with Cron

```bash
# Add to crontab
crontab -e

# Daily backup at 2 AM
0 2 * * * /path/to/backup.sh
```

## Troubleshooting

### Common Issues

#### Memory Issues
```bash
# Check memory usage
free -h
ps aux --sort=-%mem | head

# PM2 memory monitoring
pm2 monit

# Restart if high memory usage
pm2 restart mermaidmagic
```

#### Database Connection Issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connections
sudo -u postgres psql -c "SELECT count(*) FROM pg_stat_activity;"

# Restart PostgreSQL
sudo systemctl restart postgresql
```

#### SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew

# Test renewal
sudo certbot renew --dry-run
```

### Log Analysis

```bash
# Check application logs
pm2 logs mermaidmagic --lines 100

# Check system logs
sudo journalctl -u nginx -f
sudo tail -f /var/log/postgresql/postgresql-13-main.log

# Check disk space
df -h
```

## Rollback Strategy

### Blue-Green Deployment

```bash
#!/bin/bash
# deploy.sh

CURRENT_PORT=$(pm2 show mermaidmagic | grep -o 'port.*[0-9]\+' | grep -o '[0-9]\+')
NEW_PORT=$((CURRENT_PORT == 3000 ? 3001 : 3000))

# Start new version
PORT=$NEW_PORT pm2 start npm --name "mermaidmagic-new" -- start

# Health check
sleep 10
if curl -f http://localhost:$NEW_PORT/health; then
  # Update nginx config
  sed -i "s/:$CURRENT_PORT/:$NEW_PORT/g" /etc/nginx/sites-available/mermaidmagic
  sudo nginx -t && sudo systemctl reload nginx
  
  # Stop old version
  pm2 delete mermaidmagic
  pm2 restart mermaidmagic-new --name mermaidmagic
  
  echo "Deployment successful"
else
  # Rollback
  pm2 delete mermaidmagic-new
  echo "Deployment failed, rolled back"
  exit 1
fi
```

---

**Next Steps:**
- Set up monitoring dashboards
- Configure automated testing in CI/CD
- Implement disaster recovery procedures
- Scale horizontally as needed

For more deployment options and advanced configurations, check our [Architecture Guide](../ARCH.md).