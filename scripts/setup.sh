#!/bin/bash

# AI Career Advisor - Setup Script
# This script sets up the development environment

set -e

echo "🚀 Setting up AI Career Advisor..."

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

# Create environment files
echo "📝 Creating environment files..."

if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env file from .env.example"
    echo "⚠️  Please update .env with your actual API keys and configuration"
else
    echo "✅ .env file already exists"
fi

if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env file"
else
    echo "✅ backend/.env file already exists"
fi

if [ ! -f frontend/.env ]; then
    cp frontend/.env.example frontend/.env
    echo "✅ Created frontend/.env file"
else
    echo "✅ frontend/.env file already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."

# Backend dependencies
echo "Installing Python dependencies..."
cd backend
if [ ! -d "venv" ]; then
    python -m venv venv
    echo "✅ Created Python virtual environment"
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -r requirements.txt
echo "✅ Installed Python dependencies"
cd ..

# Frontend dependencies
echo "Installing Node.js dependencies..."
cd frontend
npm install
echo "✅ Installed Node.js dependencies"
cd ..

# Create logs directory
mkdir -p backend/logs
echo "✅ Created logs directory"

# Set up database
echo "🗄️  Setting up database..."
cd backend
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
python -c "from app import create_app, db; app = create_app(); app.app_context().push(); db.create_all(); print('✅ Database tables created')"
cd ..

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update .env files with your actual API keys"
echo "2. Run 'npm run dev' in the frontend directory"
echo "3. Run 'python run.py' in the backend directory"
echo "4. Or use Docker: 'docker-compose --profile development up'"
echo ""
echo "📚 For more information, see docs/development.md"
