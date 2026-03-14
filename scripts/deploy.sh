#!/bin/bash

# AI Career Advisor - Production Deployment Script
# This script deploys the application to production

set -e

echo "🚀 Deploying AI Career Advisor to Production..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if environment file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create it from .env.example"
    exit 1
fi

# Load environment variables
source .env

# Validate required environment variables
required_vars=("FLASK_ENV" "SECRET_KEY" "DATABASE_URL" "OPENROUTER_API_KEY")
for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Required environment variable $var is not set"
        exit 1
    fi
done

echo "✅ Environment variables validated"

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose --profile production down

# Pull latest images
echo "📥 Pulling latest images..."
docker-compose --profile production pull

# Build new images
echo "🔨 Building new images..."
docker-compose --profile production build

# Start services
echo "🚀 Starting services..."
docker-compose --profile production up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Check service health
echo "🏥 Checking service health..."

# Check backend health
if curl -f http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Backend is healthy"
else
    echo "❌ Backend health check failed"
    docker-compose --profile production logs backend
    exit 1
fi

# Check frontend health
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is healthy"
else
    echo "❌ Frontend health check failed"
    docker-compose --profile production logs frontend
    exit 1
fi

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "Services are running at:"
echo "- Frontend: http://localhost:3000"
echo "- Backend: http://localhost:5000"
echo "- Database: localhost:5432"
echo "- Redis: localhost:6379"
echo ""
echo "To view logs: docker-compose --profile production logs -f"
echo "To stop: docker-compose --profile production down"
