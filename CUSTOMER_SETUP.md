# 🎮 Kingdom Clash - Customer Setup Guide

## Quick Start (5 Minutes)

### Prerequisites
- Docker and Docker Compose installed
- 2GB RAM minimum
- 10GB free disk space

### Installation Steps

1. **Extract Files**
   ```bash
   unzip kingdom-clash-v1.0.zip
   cd kingdom-clash-v1.0
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   nano .env  # or use any text editor
   ```
   
   Update these values:
   ```env
   POSTGRES_PASSWORD=your_secure_password_here
   JWT_SECRET=your_jwt_secret_here
   VITE_API_URL=http://localhost:3000/api/v1
   ```
   
   Generate secure JWT secret:
   ```bash
   openssl rand -base64 32
   ```

3. **Start Application**
   ```bash
   docker-compose up -d
   ```
   
   Wait 30 seconds for services to initialize.

4. **Access Game**
   
   Open browser and navigate to:
   ```
   http://localhost
   ```
   
   Or if on a server:
   ```
   http://your-server-ip
   ```

5. **Create Account**
   - Click "Register"
   - Choose username and password
   - Start playing! 🎮

---

## Verify Installation

### Check Services Status
```bash
docker-compose ps
```

All services should show "Up" or "healthy" status.

### Check Application Health
```bash
curl http://localhost:3000/health
```

Should return:
```json
{"status":"ok","message":"Kingdom Clash API is running"}
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

---

## Common Issues & Solutions

### Issue: "Cannot connect to database"

**Solution:**
```bash
# Wait for database to initialize (can take 30-60 seconds on first start)
docker-compose logs postgres

# Restart if needed
docker-compose restart backend
```

### Issue: "Port 80 already in use"

**Solution:**
```bash
# Check what's using port 80
sudo lsof -i :80

# Stop conflicting service (e.g., Apache)
sudo systemctl stop apache2

# Or change frontend port in docker-compose.yml:
# ports:
#   - "8080:80"  # Use port 8080 instead
```

### Issue: "Authentication failed"

**Solution:**
```bash
# Check if JWT_SECRET is set in .env
cat .env | grep JWT_SECRET

# Restart backend
docker-compose restart backend
```

---

## Accessing from Network

### Local Network Access

1. **Find Server IP:**
   ```bash
   hostname -I
   ```

2. **Open Firewall (if needed):**
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   ```

3. **Access from other devices:**
   ```
   http://YOUR_SERVER_IP
   ```

### Internet Access (Public)

1. **Setup domain name** pointing to your server IP
2. **Install SSL certificate:**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

3. **Update VITE_API_URL in .env:**
   ```env
   VITE_API_URL=https://yourdomain.com/api/v1
   ```

4. **Rebuild frontend:**
   ```bash
   docker-compose up -d --build frontend
   ```

---

## Management Commands

### Start Application
```bash
docker-compose up -d
```

### Stop Application
```bash
docker-compose down
```

### Restart Application
```bash
docker-compose restart
```

### Update Application
```bash
git pull origin main  # if using git
docker-compose down
docker-compose up -d --build
```

### View Resource Usage
```bash
docker stats
```

### Backup Database
```bash
docker-compose exec postgres pg_dump -U kingdom kingdom_clash > backup.sql
```

### Restore Database
```bash
cat backup.sql | docker-compose exec -T postgres psql -U kingdom kingdom_clash
```

### Clear All Data (Reset)
```bash
docker-compose down -v
docker-compose up -d
```

---

## Production Deployment

For production use with SSL and better performance:

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

See `DEPLOYMENT_GUIDE.md` for detailed production setup.

---

## Performance Tuning

### Recommended System Requirements

**Minimum:**
- 1 CPU core
- 2GB RAM
- 10GB storage
- 10 Mbps network

**Recommended:**
- 2 CPU cores
- 4GB RAM
- 20GB storage
- 100 Mbps network

**High Traffic (100+ concurrent users):**
- 4+ CPU cores
- 8GB+ RAM
- 50GB+ storage
- 1 Gbps network

### Optimize Docker Resources

Edit `docker-compose.yml` or `docker-compose.prod.yml`:

```yaml
backend:
  deploy:
    resources:
      limits:
        cpus: '1.0'      # Adjust based on your server
        memory: 1024M
```

---

## Monitoring

### Check Application Logs
```bash
docker-compose logs -f --tail=100
```

### Check Database Size
```bash
docker-compose exec postgres psql -U kingdom kingdom_clash -c "SELECT pg_size_pretty(pg_database_size('kingdom_clash'));"
```

### Check Active Users
```bash
docker-compose exec postgres psql -U kingdom kingdom_clash -c "SELECT COUNT(*) FROM users;"
```

### Check Leaderboard
```bash
docker-compose exec postgres psql -U kingdom kingdom_clash -c "SELECT username, score, level_reached FROM leaderboard ORDER BY score DESC LIMIT 10;"
```

---

## Security Recommendations

1. **Change Default Passwords**
   - Set strong POSTGRES_PASSWORD
   - Generate secure JWT_SECRET

2. **Enable Firewall**
   ```bash
   sudo ufw enable
   sudo ufw allow 22/tcp   # SSH
   sudo ufw allow 80/tcp   # HTTP
   sudo ufw allow 443/tcp  # HTTPS
   ```

3. **Regular Updates**
   ```bash
   # Update Docker images
   docker-compose pull
   docker-compose up -d
   ```

4. **Regular Backups**
   ```bash
   # Setup daily backups
   crontab -e
   # Add: 0 2 * * * /path/to/backup-script.sh
   ```

5. **Use HTTPS in Production**
   - Get free SSL certificate from Let's Encrypt
   - See DEPLOYMENT_GUIDE.md for instructions

---

## Support

### Check Health
```bash
# API Health
curl http://localhost:3000/health

# Frontend Health
curl http://localhost

# Database Connection
docker-compose exec postgres psql -U kingdom kingdom_clash -c "SELECT 1;"
```

### Get Help
- Check logs: `docker-compose logs -f`
- Review DEPLOYMENT_GUIDE.md
- Contact support: support@yourdomain.com

---

## Uninstall

```bash
# Stop and remove containers
docker-compose down

# Remove all data (WARNING: This deletes everything!)
docker-compose down -v

# Remove Docker images (optional)
docker rmi v10-backend v10-frontend
```

---

## Summary

✅ **Installed** - Application is running
✅ **Tested** - All services healthy
✅ **Secured** - Changed default passwords
✅ **Accessible** - Game available on network
✅ **Monitored** - Logs and health checks working
✅ **Backed up** - Database backups configured

**You're all set! Enjoy Kingdom Clash! 🎮👑⚔️**


