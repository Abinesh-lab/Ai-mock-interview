# System Architecture

## Overview

AI Mock Interview is a full-stack web application that simulates real-world interview scenarios using AI-powered analysis and real-time video/audio processing.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   React Frontend                         │  │
│  │  ┌─────────────┐ ┌──────────┐ ┌──────────────────────┐  │  │
│  │  │  Home Page  │ │Dashboard │ │ Interview Component  │  │  │
│  │  └─────────────┘ └──────────┘ └──────────────────────┘  │  │
│  │                                                          │  │
│  │  Redux Store (Auth, Interview, Analysis)               │  │
│  │  ┌────────────────────────────────────────────────┐    │  │
│  │  │ State Management & Local Caching              │    │  │
│  │  └────────────────────────────────────────────────┘    │  │
│  │                                                          │  │
│  │  Services Layer                                        │  │
│  │  ┌──────────┐ ┌─────────┐ ┌─────────┐ ┌──────────┐   │  │
│  │  │    API   │ │ Speech  │ │ Media   │ │Analysis  │   │  │
│  │  │ Service  │ │Service  │ │Service  │ │Service   │   │  │
│  │  └──────────┘ └─────────┘ └─────────┘ └──────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│           WebRTC │ HTTP/WebSocket │ Web Speech API              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         API GATEWAY                              │
│                    (Express.js Server)                           │
│   ┌────────┬────────────┬──────────────────┬──────────────┐    │
│   │ CORS   │ Auth       │ Rate Limiting    │ Compression  │    │
│   └────────┴────────────┴──────────────────┴──────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                             │
│  ┌────────────────┐ ┌──────────────┐ ┌──────────────────────┐  │
│  │ Auth Routes    │ │ Interview    │ │ Analytics Routes     │  │
│  │ /auth/*        │ │ Routes       │ │ /analytics/*         │  │
│  │                │ │ /interviews/*│ │                      │  │
│  └────────────────┘ └──────────────┘ └──────────────────────┘  │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐│
│  │              Business Logic Layer                          ││
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐  ││
│  │  │ Auth Service │ │Interview     │ │Analysis Service  │  ││
│  │  │              │ │Service       │ │                  │  ││
│  │  └──────────────┘ └──────────────┘ └──────────────────┘  ││
│  └────────────────────────────────────────────────────────────┘│
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐│
│  │              Middleware Layer                              ││
│  │  ┌────────────────┐ ┌────────────────┐ ┌──────────────┐  ││
│  │  │ Authentication │ │ Validation     │ │ Error Handler│  ││
│  │  └────────────────┘ └────────────────┘ └──────────────┘  ││
│  └────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     DATA LAYER                                   │
│  ┌────────────────────────────────┐ ┌───────────────────────┐  │
│  │      MongoDB Database          │ │  Redis Cache          │  │
│  │  ┌──────────┐ ┌──────────┐    │ │ (Session/Queue)      │  │
│  │  │  Users   │ │Interview │    │ │                       │  │
│  │  │Collection│ │Collection│    │ │                       │  │
│  │  └──────────┘ └──────────┘    │ │                       │  │
│  └────────────────────────────────┘ └───────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐    │
│  │  OpenAI API  │ │   Whisper    │ │ Text-to-Speech       │    │
│  │  (GPT-4)     │ │   (STT)      │ │ (ElevenLabs/Google)  │    │
│  └──────────────┘ └──────────────┘ └──────────────────────┘    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐    │
│  │ Avatar API   │ │  Computer    │ │  File Storage        │    │
│  │ (HeyGen/D-ID)│ │  Vision      │ │ (S3/Firebase)        │    │
│  └──────────────┘ └──────────────┘ └──────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS
- **Video/Audio**: WebRTC, Mediapipe, Web Speech API
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **Charts**: Recharts

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB
- **ORM/ODM**: Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator

### AI/ML Services
- **LLM**: OpenAI GPT-4
- **Speech-to-Text**: OpenAI Whisper
- **Text-to-Speech**: ElevenLabs / Google Cloud
- **Vision**: Mediapipe / OpenAI Vision API
- **Avatar**: HeyGen / D-ID / Tavus

### Infrastructure
- **Deployment**: Docker, Kubernetes (optional)
- **CDN**: Cloudflare
- **Cache**: Redis
- **Job Queue**: Bull
- **Monitoring**: Sentry, DataDog
- **Logging**: Winston, Morgan

## Data Flow

### Interview Flow
```
1. User Initiates Interview
   ↓
2. Create Interview Session
   ↓
3. AI Greets & Explains Rules (TTS)
   ↓
4. User Provides Self-Introduction (STT)
   ↓
5. AI Analyzes Response
   ├─ Check Technical Accuracy
   ├─ Check Communication Quality
   ├─ Analyze Facial Expressions
   ├─ Measure Confidence Level
   └─ Detect Stress/Anxiety
   ↓
6. AI Asks Next Question (Difficulty Adapted)
   ↓
7. Repeat Steps 4-6 for All Rounds
   ↓
8. Interview Ends
   ↓
9. Generate Performance Report
   ├─ Calculate Scores
   ├─ Identify Strengths
   ├─ Identify Weaknesses
   ├─ Determine Readiness
   └─ Generate Recommendations
   ↓
10. Display Results to User
```

### Real-Time Analysis Pipeline
```
Video Stream                Audio Stream
    ↓                            ↓
┌─────────────────────────────────────┐
│  Face Detection & Expression        │
│  (Mediapipe)                        │
└────────────┬────────────────────────┘
             ↓
        Analysis Results
             ↓
┌─────────────────────────────────────┐
│  Voice Analysis                     │
│  - Clarity                          │
│  - Pace                             │
│  - Emotion                          │
│  - Confidence                       │
└────────────┬────────────────────────┘
             ↓
        Metrics Aggregation
             ↓
┌─────────────────────────────────────┐
│  AI Decision Engine                 │
│  - Evaluate Answer Quality          │
│  - Generate Follow-up Questions     │
│  - Adjust Difficulty                │
│  - Update Scores                    │
└─────────────────────────────────────┘
```

## Key Components

### Frontend Components
- **HomePage**: Landing page with features and CTA
- **LoginPage/RegisterPage**: User authentication
- **DashboardPage**: Interview configuration and history
- **InterviewPage**: Main interview interface
- **VideoComponent**: Video/audio capture and display
- **ResultsPage**: Performance report and analytics

### Backend Services
- **AuthService**: User registration, login, JWT validation
- **InterviewService**: Interview CRUD, question generation
- **AnalysisService**: Response evaluation, scoring
- **AIService**: OpenAI integration
- **TranscriptionService**: Speech-to-text processing

## Security Measures

### Authentication & Authorization
- JWT-based authentication
- Secure password hashing (bcrypt)
- Token expiration (7 days)
- Refresh token rotation
- Role-based access control (RBAC)

### Data Protection
- HTTPS/TLS encryption
- Data encryption at rest (MongoDB)
- Input validation and sanitization
- CORS configuration
- CSRF protection

### Privacy
- End-to-end encryption for sensitive data
- Data anonymization for analytics
- GDPR compliance
- User consent management
- Secure data deletion policies

## Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Load balancing (nginx, AWS ALB)
- Database connection pooling
- Redis for distributed caching
- Message queue for async processing

### Performance Optimization
- Database indexing on frequently queried fields
- Query optimization and pagination
- CDN for static assets
- Image compression and lazy loading
- Code splitting and bundle optimization

### Monitoring & Logging
- Centralized logging (ELK stack)
- Application performance monitoring (APM)
- Error tracking (Sentry)
- Health checks and status pages
- Alerting and notification systems

## Development Workflow

### Version Control
```
main (production)
  ↑
release (staging)
  ↑
develop (development)
  ↑
feature/* (feature branches)
```

### CI/CD Pipeline
```
Git Push
  ↓
Run Tests
  ↓
Build
  ↓
Deploy to Staging
  ↓
Integration Tests
  ↓
Deploy to Production
```

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Interviews Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref User),
  role: String,
  difficulty: String,
  duration: Number,
  status: String,
  startTime: Date,
  endTime: Date,
  answers: [{
    questionId: String,
    text: String,
    audioUrl: String,
    timestamp: Number
  }],
  overallScore: Number,
  dimensionScores: {
    technical: Number,
    communication: Number,
    confidence: Number,
    behavioral: Number
  },
  strengths: [String],
  weaknesses: [String],
  readinessLevel: String,
  transcript: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Future Enhancements

1. **Multi-language Support**: Interview in different languages
2. **Mobile App**: React Native application
3. **Team Features**: Group interviews, comparison analytics
4. **Advanced Analytics**: ML-based trend analysis
5. **Integration**: ATS system integration, calendar sync
6. **Customization**: Custom question sets, company-specific interviews
7. **Marketplace**: Interview templates and premium content
8. **API**: Public API for third-party integrations
