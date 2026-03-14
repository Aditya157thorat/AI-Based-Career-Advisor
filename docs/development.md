# Development Guide - AI Career Advisor

## Overview

This guide covers setting up and running the AI Career Advisor project in development mode.

## Prerequisites

- Node.js 18+
- Python 3.11+
- Docker & Docker Compose (optional but recommended)
- Git

## Project Structure

```
/ai-career-advisor/
├── frontend/          # Next.js application
├── backend/           # Flask Python backend
├── docs/             # Documentation
├── scripts/          # Setup and deployment scripts
└── infrastructure/   # Docker configurations
```

## Quick Start

### Option 1: Docker (Recommended)

1. Clone the repository
2. Run the setup script:
   ```bash
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```
3. Update environment files with your API keys
4. Start development environment:
   ```bash
   docker-compose --profile development up
   ```

### Option 2: Manual Setup

#### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Create virtual environment:
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create environment file:
   ```bash
   cp .env.example .env
   ```

5. Update `.env` with your API keys:
   ```
   OPENROUTER_API_KEY=your_openrouter_key
   JWT_SECRET_KEY=your_jwt_secret
   ```

6. Run the application:
   ```bash
   python run.py
   ```

#### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env.local
   ```

4. Update `.env.local` with your configuration:
   ```
   NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
   ```

5. Run the application:
   ```bash
   npm run dev
   ```

## Environment Variables

### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `FLASK_ENV` | Environment | `development` |
| `SECRET_KEY` | Flask secret key | Required |
| `DATABASE_URL` | Database connection | `sqlite:///site.db` |
| `OPENROUTER_API_KEY` | OpenRouter API key | Required |
| `JWT_SECRET_KEY` | JWT signing key | Required |
| `PORT` | Server port | `5000` |

### Frontend (.env.local)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_BACKEND_URL` | Backend URL | `http://localhost:5000` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key | Required |

## Database Setup

### Development (SQLite)

The application uses SQLite by default for development. The database file is created automatically.

### Production (PostgreSQL)

For production, update `DATABASE_URL`:
```
DATABASE_URL=postgresql://username:password@localhost:5432/dbname
```

## API Documentation

### Authentication

The application uses Clerk for authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Main Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/profile` | Get user profile |
| POST | `/api/profile` | Update user profile |
| POST | `/api/chat` | AI career advice chat |
| POST | `/api/generate-cover-letter` | Generate cover letter |
| POST | `/api/resume/enhance-summary` | Enhance resume summary |
| GET | `/api/tests` | Get mock tests |
| POST | `/api/tests/submit` | Submit test results |
| POST | `/api/interview/generate` | Generate interview questions |
| POST | `/api/interview/<id>/submit` | Submit interview answers |

## Development Workflow

1. Make changes to code
2. Test locally
3. Run tests (when available)
4. Commit changes
5. Push to repository
6. Deploy using deployment script

## Troubleshooting

### Common Issues

1. **Port conflicts**: Make sure ports 3000 and 5000 are available
2. **API key errors**: Verify your OpenRouter API key is valid
3. **Database errors**: Check database permissions and connection string
4. **CORS errors**: Ensure frontend URL is in CORS origins

### Logs

- Backend logs: `backend/logs/app.log`
- Docker logs: `docker-compose logs -f`

## Code Style

- Python: Follow PEP 8
- JavaScript/TypeScript: Use ESLint configuration
- Use meaningful variable names
- Add comments for complex logic
- Write tests for new features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Clerk Authentication](https://clerk.com/docs)
- [OpenRouter API](https://openrouter.ai/docs)
