# 🚀 Kingdom Clash - Deployment Guide

## Overview
This guide covers multiple deployment options for Kingdom Clash, from simple one-click deploys to full production setups.

---

## Option 1: Docker Deployment (Recommended for Production)

### Prerequisites
- Docker and Docker Compose installed on server
- Domain name (optional, but recommended)
- SSL certificate (Let's Encrypt recommended)

### Step 1: Prepare Production Environment

Create a production `.env` file:

```bash
# Backend
PORT=3000
DATABASE_URL=postgresql://kingdom:SECURE_PASSWORD_HERE@postgres:5432/kingdom_clash?sslmode=disable
REDIS_URL=redis://redis:6379
JWT_SECRET=GENERATE_SECURE_RANDOM_STRING_HERE

# Frontend
VITE_API_URL=https://yourdomain.com/api/v1
```

**Generate secure JWT secret:**
```bash
openssl rand -base64 32
```

### Step 2: Update Production Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: kingdom-postgres
    environment:
      POSTGRES_DB: kingdom_clash
      POSTGRES_USER: kingdom
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/migrations:/docker-entrypoint-initdb.d
    restart: always

  redis:
    image: redis:7-alpine
    container_name: kingdom-redis
    restart: always

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: kingdom-backend
    environment:
      PORT: 3000
      DATABASE_URL: ${DATABASE_URL}
      REDIS_URL: ${REDIS_URL}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
      - redis
    restart: always

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        VITE_API_URL: ${VITE_API_URL}
    container_name: kingdom-frontend
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    restart: always

volumes:
  postgres_data:
```

### Step 3: Deploy

```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d --build

# Check logs
docker-compose -f docker-compose.prod.yml logs -f

# View running containers
docker-compose -f docker-compose.prod.yml ps
```

### Step 4: Setup SSL (Optional but Recommended)

Add Nginx reverse proxy with SSL:

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com
```

---

## Option 2: Cloud Platform Deployment

### A. Deploy to Railway.app (Easiest)

**Railway** provides free hosting with automatic HTTPS:

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Kingdom Clash v1.0"
   git remote add origin YOUR_GITHUB_REPO
   git push -u origin main
   ```

2. **Deploy on Railway:**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Railway will auto-detect Docker Compose
   - Add environment variables in Railway dashboard
   - Deploy! ✅

**Cost:** Free tier available, then ~$5-10/month

### B. Deploy to Render.com

1. **Create `render.yaml`:**

```yaml
services:
  - type: web
    name: kingdom-backend
    env: docker
    dockerfilePath: ./backend/Dockerfile
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: kingdom-db
          property: connectionString
      - key: JWT_SECRET
        generateValue: true
      - key: PORT
        value: 3000

  - type: web
    name: kingdom-frontend
    env: docker
    dockerfilePath: ./frontend/Dockerfile
    envVars:
      - key: VITE_API_URL
        value: https://kingdom-backend.onrender.com/api/v1

databases:
  - name: kingdom-db
    plan: free
    databaseName: kingdom_clash
    user: kingdom
```

2. **Deploy:**
   - Go to [render.com](https://render.com)
   - Connect GitHub repo
   - Render auto-detects `render.yaml`
   - Deploy! ✅

**Cost:** Free tier available, then $7-25/month

### C. Deploy to DigitalOcean App Platform

1. Push code to GitHub
2. Go to [DigitalOcean Apps](https://cloud.digitalocean.com/apps)
3. Create new app from GitHub
4. Configure build settings
5. Add PostgreSQL database
6. Deploy! ✅

**Cost:** Starting at $5/month

---

## Option 3: VPS Deployment (Full Control)

### Recommended VPS Providers
- **DigitalOcean** - $4-6/month
- **Linode** - $5/month
- **Vultr** - $2.50-6/month
- **AWS Lightsail** - $3.50-5/month

### Setup Steps

1. **Create VPS:**
   - Ubuntu 22.04 LTS
   - At least 1GB RAM
   - 25GB storage

2. **Install Docker:**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   
   # Install Docker Compose
   sudo apt-get install docker-compose-plugin
   ```

3. **Clone & Deploy:**
   ```bash
   git clone YOUR_REPO
   cd V1.0
   
   # Create .env file with production values
   nano .env
   
   # Deploy
   docker-compose up -d --build
   ```

4. **Setup Firewall:**
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```

5. **Setup Domain:**
   - Point your domain to VPS IP address
   - Setup SSL with Let's Encrypt (see above)

---

## Option 4: Static Export (Frontend Only)

If you want to host just the frontend with a separate backend:

### Build Frontend

```bash
cd frontend
npm run build
```

This creates a `dist/` folder with optimized static files.

### Deploy Static Files

**Netlify:**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
cd frontend
netlify deploy --prod --dir=dist
```

**Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel --prod
```

**GitHub Pages / Cloudflare Pages:**
- Just upload the `dist/` folder
- Configure build settings in platform

---

## Option 5: Electron Desktop App

Package as a desktop application:

### Setup Electron

```bash
cd frontend
npm install electron electron-builder --save-dev
```

### Create `electron.js`:

```javascript
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  win.loadFile('dist/index.html');
}

app.whenReady().then(createWindow);
```

### Build Desktop App

```bash
# Build for Windows
npm run build
electron-builder --win

# Build for Mac
electron-builder --mac

# Build for Linux
electron-builder --linux
```

---

## Performance Optimization

### 1. Frontend Optimization

Already done in build:
- ✅ Code splitting
- ✅ Minification
- ✅ Asset optimization
- ✅ Tree shaking

### 2. Backend Optimization

Add to `docker-compose.prod.yml`:

```yaml
backend:
  # ... existing config ...
  deploy:
    resources:
      limits:
        cpus: '0.5'
        memory: 512M
  healthcheck:
    test: ["CMD", "wget", "-q", "--spider", "http://localhost:3000/health"]
    interval: 30s
    timeout: 10s
    retries: 3
```

### 3. Database Optimization

```bash
# Backup database
docker-compose exec postgres pg_dump -U kingdom kingdom_clash > backup.sql

# Optimize queries with indexes (already included in migrations)
```

### 4. Enable Gzip Compression

In `frontend/Dockerfile`, nginx is already configured with gzip.

---

## Monitoring & Maintenance

### Check Application Health

```bash
# Check all services
docker-compose ps

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Check resource usage
docker stats
```

### Database Backups

```bash
# Automated daily backups
crontab -e

# Add this line:
0 2 * * * docker-compose exec postgres pg_dump -U kingdom kingdom_clash > /backups/kingdom_$(date +\%Y\%m\%d).sql
```

### Update Application

```bash
git pull origin main
docker-compose down
docker-compose up -d --build
```

---

## Customer Package Options

### Option A: Docker Image (Recommended)

1. **Build and save Docker images:**
   ```bash
   docker-compose build
   docker save -o kingdom-clash.tar \
     v10-backend v10-frontend postgres:15-alpine redis:7-alpine
   ```

2. **Provide to customer:**
   - `kingdom-clash.tar` (Docker images)
   - `docker-compose.yml`
   - `.env.example`
   - `DEPLOYMENT_GUIDE.md` (this file)
   - `README.md`

3. **Customer deployment:**
   ```bash
   docker load -i kingdom-clash.tar
   docker-compose up -d
   ```

### Option B: Source Code Package

```bash
# Create release package
tar -czf kingdom-clash-v1.0.tar.gz \
  --exclude=node_modules \
  --exclude=.git \
  --exclude=dist \
  --exclude=build \
  .
```

Provide:
- Source code archive
- Installation instructions
- Environment setup guide
- Database migrations

### Option C: Hosted SaaS

Host the game yourself and provide:
- Customer accounts/login
- Custom domains per customer
- White-label options
- Usage analytics
- Customer support

**Pricing Model:**
- Monthly subscription ($29-99/month)
- One-time license fee
- Pay-per-player model

---

## Cost Estimates

### Self-Hosted (VPS)
- **Server:** $5-10/month
- **Domain:** $10-15/year
- **SSL:** Free (Let's Encrypt)
- **Total:** ~$6-11/month

### Cloud Platform
- **Railway/Render Free Tier:** $0/month (with limits)
- **Railway/Render Paid:** $10-25/month
- **DigitalOcean App Platform:** $12-25/month
- **AWS/GCP (with load balancing):** $30-100/month

### Managed SaaS (Your Hosting)
- **Infrastructure:** $20-50/month
- **CDN (Cloudflare):** Free
- **Monitoring (Datadog):** $15/month
- **Total:** $35-65/month

---

## Security Checklist

- ✅ Change default passwords
- ✅ Use strong JWT secret
- ✅ Enable HTTPS/SSL
- ✅ Setup firewall rules
- ✅ Regular security updates
- ✅ Database backups
- ✅ Rate limiting on API
- ✅ CORS configuration
- ✅ Environment variables (no hardcoded secrets)
- ✅ SQL injection prevention (parameterized queries)

---

## Support & Maintenance

### Recommended Tools

**Monitoring:**
- [UptimeRobot](https://uptimerobot.com) - Free uptime monitoring
- [Datadog](https://www.datadoghq.com) - Application monitoring
- [Sentry](https://sentry.io) - Error tracking

**Analytics:**
- [Google Analytics](https://analytics.google.com)
- [Plausible](https://plausible.io) - Privacy-friendly analytics

**CDN:**
- [Cloudflare](https://www.cloudflare.com) - Free CDN + DDoS protection

---

## Quick Start Commands

```bash
# Development
docker-compose up -d
# Access: http://localhost:5173

# Production Build
docker-compose -f docker-compose.prod.yml up -d --build
# Access: http://your-server-ip

# Stop Services
docker-compose down

# View Logs
docker-compose logs -f

# Database Backup
docker-compose exec postgres pg_dump -U kingdom kingdom_clash > backup.sql

# Database Restore
cat backup.sql | docker-compose exec -T postgres psql -U kingdom kingdom_clash
```

---

## Next Steps

1. ✅ Choose deployment platform
2. ✅ Setup domain & SSL
3. ✅ Deploy application
4. ✅ Test all features
5. ✅ Setup monitoring
6. ✅ Configure backups
7. ✅ Launch! 🚀

---

**Need Help?**
- Check logs: `docker-compose logs -f`
- Test health: `curl http://localhost:3000/health`
- Database check: `docker-compose exec postgres psql -U kingdom kingdom_clash`

**Success!** Your game is now ready for customers! 🎉


