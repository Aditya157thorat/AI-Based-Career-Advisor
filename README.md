# AI Career Advisor 🚀

An intelligent career guidance platform that leverages AI to help users make informed career decisions, enhance their resumes, prepare for interviews, and generate professional cover letters.

## ✨ Features

- 🤖 **AI-Powered Career Advice**: Get personalized career guidance based on your profile
- 📝 **Resume Enhancement**: AI-powered resume summary optimization
- ✉️ **Cover Letter Generation**: Generate professional cover letters for job applications
- 🎯 **Interview Preparation**: Practice with AI-generated interview questions
- 📊 **Mock Tests**: Assess your skills with domain-specific tests
- 📈 **Dashboard Insights**: Track your progress with detailed analytics
- 🔐 **Secure Authentication**: Integration with Clerk for secure user management

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js      │    │     Flask      │    │   PostgreSQL   │
│   Frontend     │◄──►│    Backend     │◄──►│   Database     │
│   (Port 3000)  │    │   (Port 5000)  │    │   (Port 5432)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │      Redis      │
                    │     Cache       │
                    │   (Port 6379)  │
                    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- Docker & Docker Compose (recommended)

### Option 1: Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-career-advisor
   ```

2. **Run setup script**
   ```bash
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

3. **Configure environment**
   ```bash
   # Update .env files with your API keys
   nano .env
   nano backend/.env
   nano frontend/.env
   ```

4. **Start development environment**
   ```bash
   docker-compose --profile development up
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api/health

### Option 2: Manual Setup

#### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Update .env with your API keys
python run.py
```

#### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Update .env.local with your configuration
npm run dev
```

## 📁 Project Structure

```
/ai-career-advisor/
├── frontend/                    # Next.js application
│   ├── src/
│   │   ├── app/                # App Router pages
│   │   ├── components/          # React components
│   │   ├── lib/                # Utilities and API client
│   │   └── types/              # TypeScript definitions
│   ├── public/                 # Static assets
│   └── package.json
├── backend/                     # Flask Python backend
│   ├── app/
│   │   ├── models/             # Database models
│   │   ├── routes/             # API routes
│   │   ├── services/           # Business logic
│   │   ├── middleware/         # Custom middleware
│   │   └── utils/             # Utilities
│   ├── tests/                 # Test suite
│   ├── requirements.txt
│   └── run.py
├── docs/                      # Documentation
├── scripts/                   # Setup and deployment scripts
├── infrastructure/            # Docker configurations
└── docker-compose.yml
```

## 🔧 Environment Variables

### Required Environment Variables

#### Backend (.env)
```env
FLASK_ENV=development
SECRET_KEY=your-secret-key
OPENROUTER_API_KEY=your-openrouter-api-key
JWT_SECRET_KEY=your-jwt-secret-key
DATABASE_URL=sqlite:///site.db
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your-clerk-public-key
```

### Getting API Keys

1. **OpenRouter API Key**: [OpenRouter Dashboard](https://openrouter.ai/keys)
2. **Clerk Keys**: [Clerk Dashboard](https://dashboard.clerk.com/)

## 📚 Documentation

- [Development Guide](./docs/development.md) - Local development setup
- [Deployment Guide](./docs/deployment.md) - Production deployment
- [API Documentation](./docs/api.md) - Complete API reference

## 🧪 Testing

```bash
# Backend tests
cd backend
python -m pytest tests/

# Frontend tests
cd frontend
npm test
```

## 🚀 Deployment

### Development Deployment
```bash
docker-compose --profile development up
```

### Production Deployment
```bash
./scripts/deploy.sh
```

### Manual Production Setup
See [Deployment Guide](./docs/deployment.md) for detailed instructions.

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 14 with App Router
- **Language**: JavaScript/TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui
- **Authentication**: Clerk
- **State Management**: React Context
- **Icons**: Lucide React

### Backend
- **Framework**: Flask
- **Language**: Python 3.11
- **Database**: PostgreSQL (production), SQLite (development)
- **ORM**: SQLAlchemy
- **Authentication**: JWT with Clerk integration
- **Caching**: Redis
- **AI Integration**: OpenRouter API

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (production)
- **WSGI Server**: Gunicorn (production)
- **Process Management**: systemd (production)

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Write tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📖 [Documentation](./docs/)
- 🐛 [Issue Tracker](https://github.com/yourorg/ai-career-advisor/issues)
- 📧 [Email Support](mailto:support@yourdomain.com)

## 🙏 Acknowledgments

- [OpenRouter](https://openrouter.ai/) for AI model access
- [Clerk](https://clerk.com/) for authentication services
- [Next.js](https://nextjs.org/) for the frontend framework
- [Flask](https://flask.palletsprojects.com/) for the backend framework

## 📊 Project Status

![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

**Built with ❤️ for career development professionals**
