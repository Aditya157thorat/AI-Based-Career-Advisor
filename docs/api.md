# API Documentation - AI Career Advisor

## Base URL

- Development: `http://localhost:5000`
- Production: `https://api.yourdomain.com`

## Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Response Format

All API responses follow this structure:

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "message": "Detailed error description"
}
```

## Endpoints

### Health Check

#### GET /api/health

Check if the backend service is running.

**Response:**
```json
{
  "status": "healthy",
  "message": "Backend is running!"
}
```

---

### User Profile

#### GET /api/profile

Get user profile information.

**Authentication:** Required

**Response:**
```json
{
  "domain": "Technology",
  "role": "Software Developer",
  "experience": "3",
  "skills": ["JavaScript", "Python", "React"],
  "goals": "Become a senior developer",
  "onboarded": true
}
```

#### POST /api/profile

Update user profile information.

**Authentication:** Required

**Request Body:**
```json
{
  "industry": "Technology",
  "subIndustry": "Software Development",
  "experience": "3",
  "skills": ["JavaScript", "Python", "React"],
  "goals": "Become a senior developer",
  "onboarded": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user_id": "user_123",
    "onboarded": true,
    "skills": ["JavaScript", "Python", "React"],
    "goals": "Become a senior developer",
    "domain": "Technology",
    "role": "Software Developer",
    "experience": "3"
  }
}
```

---

### AI Chat

#### POST /api/chat

Get AI-powered career advice.

**Authentication:** Optional

**Request Body:**
```json
{
  "message": "What skills do I need for a software engineering career?"
}
```

**Response:**
```json
{
  "response": "For a software engineering career, you'll need strong programming skills..."
}
```

---

### Cover Letter Generation

#### POST /api/generate-cover-letter

Generate a professional cover letter.

**Authentication:** Optional

**Request Body:**
```json
{
  "job_title": "Senior Software Engineer",
  "company_name": "Tech Corp",
  "job_description": "We are looking for an experienced software engineer...",
  "user_name": "John Doe"
}
```

**Query Parameters:**
- `variant` (optional): `standard`, `creative`, `formal`

**Response:**
```json
{
  "success": true,
  "cover_letter": "Dear Hiring Manager,\n\nI am writing to express my interest..."
}
```

---

### Resume Enhancement

#### POST /api/resume/enhance-summary

Enhance resume summary using AI.

**Authentication:** Optional

**Request Body:**
```json
{
  "summary": "Experienced software developer with 3 years of experience",
  "domain": "Technology",
  "role": "Software Developer",
  "experience": "3"
}
```

**Response:**
```json
{
  "success": true,
  "enhanced_summary": "Results-driven software developer with 3 years of experience..."
}
```

---

### Mock Tests

#### GET /api/tests

Get list of available mock tests.

**Authentication:** Not required

**Response:**
```json
{
  "tests": [
    {
      "id": 1,
      "title": "JavaScript Fundamentals",
      "category": "Technical",
      "time": 30,
      "total_questions": 20,
      "total_marks": 100
    }
  ],
  "count": 1
}
```

#### POST /api/tests/submit

Submit mock test results.

**Authentication:** Required

**Request Body:**
```json
{
  "testId": 1,
  "score": 85,
  "correct": 17,
  "wrong": 3,
  "answers": {
    "question_1": "A",
    "question_2": "C"
  }
}
```

**Response:**
```json
{
  "message": "Test attempt saved",
  "attemptId": 123
}
```

---

### Interview Sessions

#### POST /api/interview/generate

Generate interview questions based on user profile.

**Authentication:** Required

**Request Body:**
```json
{
  "role": "Software Developer",
  "experience": "3"
}
```

**Response:**
```json
{
  "session_id": "uuid-string",
  "domain": "Technology",
  "role": "Software Developer",
  "experience": "3",
  "rounds": {
    "hr": [
      {
        "question": "Tell me about yourself",
        "type": "behavioral"
      }
    ],
    "technical": [
      {
        "question": "Explain REST API principles",
        "type": "technical"
      }
    ],
    "scenario": [
      {
        "question": "How would you handle a tight deadline?",
        "type": "scenario"
      }
    ]
  },
  "total_questions": 3
}
```

#### POST /api/interview/{session_id}/submit

Submit interview answers for evaluation.

**Authentication:** Required

**Request Body:**
```json
{
  "answers": {
    "hr_1": "I am a software developer with 3 years of experience...",
    "technical_1": "REST API principles include statelessness...",
    "scenario_1": "I would prioritize tasks and communicate with stakeholders..."
  }
}
```

**Response:**
```json
{
  "session_id": "uuid-string",
  "score": 85,
  "feedback": {
    "overall_score": 85,
    "hr_feedback": "Good articulation of experience...",
    "technical_feedback": "Strong understanding of concepts...",
    "scenario_feedback": "Well-structured approach..."
  }
}
```

#### GET /api/interview/history

Get interview history for current user.

**Authentication:** Required

**Response:**
```json
{
  "sessions": [
    {
      "session_id": "uuid-string",
      "date": "2024-01-15T10:30:00Z",
      "domain": "Technology",
      "role": "Software Developer",
      "experience": "3",
      "question_count": 10,
      "status": "completed",
      "score": 85,
      "completed_at": "2024-01-15T11:00:00Z"
    }
  ],
  "total_sessions": 1
}
```

#### GET /api/interview/{session_id}

Get specific interview session details.

**Authentication:** Required

**Response:**
```json
{
  "session_id": "uuid-string",
  "domain": "Technology",
  "role": "Software Developer",
  "experience": "3",
  "questions": { ... },
  "answers": { ... },
  "feedback": { ... },
  "score": 85,
  "status": "completed",
  "created_at": "2024-01-15T10:30:00Z",
  "started_at": "2024-01-15T10:35:00Z",
  "completed_at": "2024-01-15T11:00:00Z"
}
```

---

### Documents

#### POST /api/documents

Save a document (resume, cover letter, etc.).

**Authentication:** Required

**Request Body:**
```json
{
  "type": "resume",
  "title": "My Resume",
  "content": "John Doe\nSoftware Developer\n...",
  "isAI": false
}
```

**Response:**
```json
{
  "message": "Document saved",
  "docId": 123
}
```

---

### Dashboard Insights

#### POST /api/dashboard/insights

Generate dynamic dashboard insights.

**Authentication:** Not required

**Request Body:**
```json
{
  "domain": "Technology",
  "role": "Software Developer",
  "experience": "3"
}
```

**Response:**
```json
{
  "skills_trends": [
    {
      "skill": "JavaScript",
      "demand": "High",
      "growth": "+15%"
    }
  ],
  "salary_insights": {
    "average": "$85,000",
    "range": "$70,000 - $120,000"
  },
  "career_path": [
    {
      "level": "Junior Developer",
      "experience": "0-2 years"
    },
    {
      "level": "Senior Developer",
      "experience": "3-5 years"
    }
  ]
}
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 404 | Not Found |
| 500 | Internal Server Error |

## Rate Limiting

- API requests are limited to 100 requests per minute per user
- Exceeding limits will result in HTTP 429 status

## Data Validation

All input data is validated according to these rules:

- **Strings**: Must not be empty, trimmed of whitespace
- **Arrays**: Must be non-empty for required fields
- **Email**: Must be valid email format
- **Experience**: Must be one of: "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10+"

## SDKs and Libraries

### JavaScript/TypeScript

```javascript
// Example API client
const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

class CareerAdvisorAPI {
  constructor(token) {
    this.token = token;
  }

  async getProfile() {
    const response = await fetch(`${API_BASE_URL}/api/profile`, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  }

  async updateProfile(profileData) {
    const response = await fetch(`${API_BASE_URL}/api/profile`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(profileData)
    });
    return response.json();
  }
}
```

### Python

```python
import requests

class CareerAdvisorAPI:
    def __init__(self, base_url, token=None):
        self.base_url = base_url
        self.token = token
        self.headers = {
            'Content-Type': 'application/json',
            **({'Authorization': f'Bearer {token}'} if token else {})
        }
    
    def get_profile(self):
        response = requests.get(
            f'{self.base_url}/api/profile',
            headers=self.headers
        )
        return response.json()
    
    def update_profile(self, profile_data):
        response = requests.post(
            f'{self.base_url}/api/profile',
            json=profile_data,
            headers=self.headers
        )
        return response.json()
```

## Testing

### Testing the API

Use these tools for API testing:

1. **Postman**: Import the API collection
2. **cURL**: Command line testing
3. **Jest/Supertest**: Automated testing

### Example cURL Commands

```bash
# Health check
curl -X GET http://localhost:5000/api/health

# Get profile (with token)
curl -X GET http://localhost:5000/api/profile \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update profile
curl -X POST http://localhost:5000/api/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"industry":"Technology","subIndustry":"Software Development"}'

# Generate cover letter
curl -X POST http://localhost:5000/api/generate-cover-letter \
  -H "Content-Type: application/json" \
  -d '{"job_title":"Software Engineer","company_name":"Tech Corp","job_description":"We are looking for..."}'
```

## Changelog

### v1.0.0
- Initial API release
- User profile management
- AI chat functionality
- Cover letter generation
- Resume enhancement
- Mock tests
- Interview sessions
- Document management
- Dashboard insights

## Support

For API support:
- Documentation: [docs.yourdomain.com](https://docs.yourdomain.com)
- Issues: [github.com/yourorg/ai-career-advisor/issues](https://github.com/yourorg/ai-career-advisor/issues)
- Email: api-support@yourdomain.com
