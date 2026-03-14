# Deployment Guide - AI Career Advisor

## Overview

This guide covers deploying the AI Career Advisor project to production environments.

## Deployment Options

### 1. Docker Compose (Recommended)

#### Prerequisites

- Docker & Docker Compose
- Production server (Linux recommended)
- Domain name (optional)
- SSL certificate (optional but recommended)

#### Quick Deployment

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd ai-career-advisor
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

2. **Configure Environment**
   ```bash
   # Update .env with production values
   cp .env.example .env
   nano .env
   ```

3. **Deploy**
   ```bash
   chmod +x scripts/deploy.sh
   ./scripts/deploy.sh
   ```

#### Production Environment Variables

```env
# Flask Configuration
FLASK_ENV=production
SECRET_KEY=your-super-secret-key-here
PORT=5000

# Database (PostgreSQL recommended)
DATABASE_URL=postgresql://user:password@localhost:5432/ai_career_advisor

# AI Services
OPENROUTER_API_KEY=your-openrouter-api-key
JWT_SECRET_KEY=your-jwt-secret-key

# CORS
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Frontend
NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
```

### 2. Manual Deployment

#### Backend Deployment

1. **Server Setup**
   ```bash
   # Install Python and dependencies
   sudo apt update
   sudo apt install python3 python3-pip python3-venv postgresql postgresql-contrib nginx
   
   # Create application user
   sudo useradd -m -s /bin/bash ai-advisor
   sudo su - ai-advisor
   ```

2. **Application Setup**
   ```bash
   git clone <repository-url>
   cd ai-career-advisor/backend
   
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Database Setup**
   ```bash
   sudo -u postgres createdb ai_career_advisor
   sudo -u postgres createuser --interactive
   ```

4. **Gunicorn Service**
   ```bash
   # Create systemd service
   sudo nano /etc/systemd/system/ai-advisor.service
   ```

   ```ini
   [Unit]
   Description=AI Career Advisor Backend
   After=network.target

   [Service]
   User=ai-advisor
   Group=ai-advisor
   WorkingDirectory=/home/ai-advisor/ai-career-advisor/backend
   Environment="PATH=/home/ai-advisor/ai-career-advisor/backend/venv/bin"
   ExecStart=/home/ai-advisor/ai-career-advisor/backend/venv/bin/gunicorn --workers 4 --bind 127.0.0.1:5000 wsgi:app
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```

   ```bash
   sudo systemctl start ai-advisor
   sudo systemctl enable ai-advisor
   ```

5. **Nginx Configuration**
   ```bash
   sudo nano /etc/nginx/sites-available/ai-advisor
   ```

   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;

       location / {
           proxy_pass http://127.0.0.1:5000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

   ```bash
   sudo ln -s /etc/nginx/sites-available/ai-advisor /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

#### Frontend Deployment

1. **Build Application**
   ```bash
   cd frontend
   npm install
   npm run build
   ```

2. **Serve with Nginx**
   ```bash
   sudo nano /etc/nginx/sites-available/ai-advisor-frontend
   ```

   ```nginx
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;
       root /home/ai-advisor/ai-career-advisor/frontend/.next;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       location /api {
           proxy_pass http://127.0.0.1:5000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

### 3. Cloud Deployment (AWS/DigitalOcean/Azure)

#### Using Docker

1. **Provision Server**
   - Choose cloud provider
   - Create Ubuntu 22.04 server (2GB RAM minimum)
   - Configure security groups (ports 80, 443, 22)

2. **Install Docker**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

3. **Deploy Application**
   ```bash
   git clone <repository-url>
   cd ai-career-advisor
   ./scripts/deploy.sh
   ```

#### Using Managed Services

- **Database**: AWS RDS, DigitalOcean Managed Database
- **Caching**: AWS ElastiCache, DigitalOcean Redis
- **Load Balancer**: AWS ALB, DigitalOcean Load Balancer
- **CDN**: AWS CloudFront, DigitalOcean CDN

## SSL/HTTPS Setup

### Using Let's Encrypt

1. **Install Certbot**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   ```

2. **Generate Certificate**
   ```bash
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

3. **Auto-renewal**
   ```bash
   sudo crontab -e
   # Add: 0 12 * * * /usr/bin/certbot renew --quiet
   ```

## Monitoring and Logging

### Application Monitoring

1. **Health Checks**
   - Backend: `GET /api/health`
   - Frontend: HTTP 200 response

2. **Log Management**
   ```bash
   # View logs
   docker-compose logs -f
   
   # Rotate logs
   sudo nano /etc/logrotate.d/ai-advisor
   ```

3. **Monitoring Tools**
   - Prometheus + Grafana
   - Uptime Robot
   - DataDog (optional)

### Backup Strategy

1. **Database Backups**
   ```bash
   # PostgreSQL
   pg_dump ai_career_advisor > backup_$(date +%Y%m%d).sql
   
   # Automated backup
   0 2 * * * pg_dump ai_career_advisor | gzip > /backups/db_backup_$(date +\%Y\%m\%d).sql.gz
   ```

2. **File Backups**
   ```bash
   # Backup user uploads and logs
   tar -czf backup_$(date +%Y%m%d).tar.gz /home/ai-advisor/ai-career-advisor/uploads /home/ai-advisor/ai-career-advisor/logs
   ```

## Security Considerations

### Production Security Checklist

- [ ] Change all default passwords
- [ ] Use HTTPS everywhere
- [ ] Implement rate limiting
- [ ] Set up firewall rules
- [ ] Regular security updates
- [ ] Monitor access logs
- [ ] Use environment variables for secrets
- [ ] Implement CORS properly
- [ ] Validate all inputs
- [ ] Use parameterized queries

### Performance Optimization

1. **Database Optimization**
   - Add indexes to frequently queried columns
   - Use connection pooling
   - Implement caching

2. **Frontend Optimization**
   - Enable gzip compression
   - Use CDN for static assets
   - Implement browser caching
   - Optimize images

3. **Backend Optimization**
   - Use Redis for caching
   - Implement async processing
   - Load balancing for high traffic

## Scaling Considerations

### Horizontal Scaling

- Multiple backend instances behind load balancer
- Database read replicas
- CDN for static content
- Microservices architecture

### Vertical Scaling

- Increase server resources
- Optimize database queries
- Implement caching layers

## Troubleshooting

### Common Production Issues

1. **Database Connection Errors**
   - Check connection string
   - Verify database is running
   - Check firewall rules

2. **High Memory Usage**
   - Monitor with `htop`
   - Check for memory leaks
   - Optimize database queries

3. **Slow Response Times**
   - Enable query logging
   - Check network latency
   - Profile application code

### Emergency Procedures

1. **Service Recovery**
   ```bash
   # Restart services
   docker-compose restart
   
   # Check logs
   docker-compose logs backend
   ```

2. **Database Recovery**
   ```bash
   # Restore from backup
   psql ai_career_advisor < backup_file.sql
   ```

## Support and Maintenance

### Regular Maintenance Tasks

- Weekly: Check logs and monitor performance
- Monthly: Apply security updates
- Quarterly: Review and rotate secrets
- Annually: Architecture review and optimization

### Contact Information

- Technical support: [support@yourdomain.com]
- Documentation: [docs.yourdomain.com]
- Status page: [status.yourdomain.com]
