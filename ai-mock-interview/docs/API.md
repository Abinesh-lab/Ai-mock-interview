# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All endpoints (except auth) require JWT token in header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Request:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure_password"
}
```

Response:
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "token": "jwt_token"
}
```

### Login User
**POST** `/auth/login`

Request:
```json
{
  "email": "john@example.com",
  "password": "secure_password"
}
```

Response: (Same as register)

### Get Profile
**GET** `/auth/profile`

Response:
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Logout
**POST** `/auth/logout`

Response:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Interview Endpoints

### Start Interview
**POST** `/interviews/start`

Request:
```json
{
  "role": "Java Developer",
  "difficulty": "Medium",
  "duration": 45
}
```

Response:
```json
{
  "success": true,
  "interviewId": "interview_id",
  "message": "Interview started"
}
```

### Get Interview
**GET** `/interviews/:interviewId`

Response:
```json
{
  "success": true,
  "interview": {
    "id": "interview_id",
    "userId": "user_id",
    "role": "Java Developer",
    "difficulty": "Medium",
    "duration": 45,
    "status": "in_progress",
    "startTime": "2024-01-09T12:00:00Z",
    "answers": [],
    "createdAt": "2024-01-09T12:00:00Z"
  }
}
```

### Submit Answer
**POST** `/interviews/:interviewId/answer`

Request:
```json
{
  "questionId": "q1",
  "text": "My answer to the question...",
  "audioUrl": "https://example.com/audio.mp3"
}
```

Response:
```json
{
  "success": true,
  "message": "Answer recorded"
}
```

### End Interview
**POST** `/interviews/:interviewId/end`

Response:
```json
{
  "success": true,
  "message": "Interview ended and evaluated",
  "interviewId": "interview_id"
}
```

### Get Interview Results
**GET** `/interviews/:interviewId/results`

Response:
```json
{
  "success": true,
  "results": {
    "overallScore": 78,
    "dimensionScores": {
      "technical": 75,
      "communication": 80,
      "confidence": 78,
      "behavioral": 78
    },
    "strengths": [
      "Good problem-solving skills",
      "Clear communication",
      "Strong technical knowledge"
    ],
    "weaknesses": [
      "Needs better time management",
      "Could improve confidence"
    ],
    "readinessLevel": "Job Ready",
    "transcript": "Full interview transcript..."
  }
}
```

### Get Interview History
**GET** `/interviews`

Query Parameters:
- `limit`: Number of results (default: 10)
- `page`: Page number (default: 1)
- `role`: Filter by role
- `difficulty`: Filter by difficulty

Response:
```json
{
  "success": true,
  "interviews": [
    {
      "id": "interview_id",
      "role": "Java Developer",
      "difficulty": "Medium",
      "overallScore": 78,
      "status": "completed",
      "createdAt": "2024-01-09T12:00:00Z"
    }
  ],
  "total": 1,
  "page": 1
}
```

---

## Analytics Endpoints

### Get Dashboard Analytics
**GET** `/analytics/dashboard`

Response:
```json
{
  "success": true,
  "analytics": {
    "totalInterviews": 5,
    "averageScore": 78,
    "scoreDistribution": {
      "excellent": 2,
      "good": 2,
      "average": 1,
      "needsWork": 0
    },
    "roleStats": {
      "Java Developer": 3,
      "Full Stack Developer": 2
    },
    "recentInterviews": []
  }
}
```

### Get Performance Metrics
**GET** `/analytics/performance`

Response:
```json
{
  "success": true,
  "performance": {
    "dimensionAverages": {
      "technical": 78,
      "communication": 80,
      "confidence": 78,
      "behavioral": 76
    },
    "totalInterviews": 5,
    "improvementTrend": [
      {
        "date": "2024-01-09T12:00:00Z",
        "score": 75
      }
    ]
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid input",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access token required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Unauthorized access"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Rate Limiting

Endpoints have rate limiting:
- 100 requests per 15 minutes per IP
- 1000 requests per hour per user

---

## Webhook Events

### Interview Completed
```json
{
  "event": "interview.completed",
  "interviewId": "interview_id",
  "userId": "user_id",
  "timestamp": "2024-01-09T12:30:00Z",
  "score": 78
}
```

---

## Best Practices

1. **Always include error handling** for all API calls
2. **Implement retry logic** for failed requests
3. **Store tokens securely** (not in localStorage for production)
4. **Validate input** before sending to API
5. **Use pagination** for list endpoints
6. **Implement request debouncing** for repetitive calls
7. **Monitor rate limits** and implement backoff strategies
8. **Use webhooks** for real-time notifications

---

## Code Examples

### JavaScript/TypeScript
```typescript
const response = await fetch('http://localhost:5000/api/interviews/start', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    role: 'Java Developer',
    difficulty: 'Medium',
    duration: 45
  })
})

const data = await response.json()
```

### cURL
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password"
  }'
```

### Python
```python
import requests

response = requests.post(
  'http://localhost:5000/api/auth/login',
  json={
    'email': 'user@example.com',
    'password': 'password'
  }
)

data = response.json()
```
