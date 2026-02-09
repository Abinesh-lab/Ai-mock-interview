# 🎥 AI Mock Interview Platform

A comprehensive AI-powered mock interview simulation system with real-time video and audio analysis.

## 📋 Features

### Core Features
- ✅ Real-time video and audio streaming
- ✅ AI interviewer with natural language processing
- ✅ Live speech-to-text and text-to-speech
- ✅ Real-time facial expression and body language analysis
- ✅ Dynamic difficulty adaptation
- ✅ Multi-round interview simulation
- ✅ Comprehensive performance scoring and analytics

### Interview Rounds
1. **Introduction Phase** - Greeting and self-introduction
2. **Technical Round** - Role-based technical questions
3. **Problem-Solving Round** - Real-world scenarios and coding challenges
4. **Behavioral/HR Round** - Soft skills assessment
5. **Stress Interview Round** - Pressure-based evaluation
6. **Closing Round** - Candidate questions and wrap-up

### Supported Roles
- Java Developer
- Full Stack Developer
- MERN Stack Developer
- Data Analyst
- Fresher

## 🏗️ Tech Stack

### Frontend
- **Framework**: React 18 / Next.js 14
- **Styling**: Tailwind CSS
- **Video**: WebRTC, Mediapipe
- **Audio**: Web Speech API, OpenAI Whisper
- **State Management**: Redux Toolkit
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **AI/LLM**: OpenAI GPT-4, Whisper API
- **Video Processing**: OpenCV
- **Audio Processing**: librosa, PyDub
- **Job Queue**: Bull (Redis)

### AI Services
- **LLM**: OpenAI GPT-4 / Anthropic Claude
- **Vision**: OpenAI Vision API / Google Vision API
- **Avatar**: D-ID, HeyGen, or Tavus
- **Speech**: ElevenLabs or Google Text-to-Speech

## 📁 Project Structure

```
ai-mock-interview/
├── frontend/                 # React/Next.js application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── hooks/           # Custom React hooks
│   │   ├── store/           # Redux store
│   │   ├── utils/           # Utility functions
│   │   └── styles/          # Tailwind CSS
│   ├── public/              # Static assets
│   └── package.json
│
├── backend/                  # Node.js/Express server
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Database models
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Express middleware
│   │   ├── utils/           # Helper functions
│   │   └── config/          # Configuration
│   ├── uploads/             # Video/audio uploads
│   └── package.json
│
├── docs/                     # Documentation
│   ├── API.md               # API documentation
│   ├── SETUP.md             # Setup instructions
│   └── ARCHITECTURE.md      # System architecture
│
└── package.json             # Root package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB
- OpenAI API Key
- Webcam and microphone access
- Modern web browser with WebRTC support

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd ai-mock-interview
```

2. Install all dependencies
```bash
npm run install-all
```

3. Configure environment variables

**Frontend (.env.local)**
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_OPENAI_API_KEY=your_key_here
```

**Backend (.env)**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-mock-interview
OPENAI_API_KEY=your_key_here
JWT_SECRET=your_secret_here
NODE_ENV=development
```

4. Start development servers
```bash
npm run dev
```

Frontend runs at: http://localhost:3000
Backend runs at: http://localhost:5000

## 📊 Performance Evaluation Metrics

The system evaluates candidates on:

### Technical Skills (30%)
- Conceptual understanding
- Problem-solving approach
- Code quality and logic
- Best practices knowledge

### Communication Skills (25%)
- Voice clarity and fluency
- Articulation
- Language proficiency
- Response organization

### Confidence & Body Language (25%)
- Eye contact
- Facial expressions
- Posture
- Gesture appropriateness
- Stress handling

### Experience & Behavioral (20%)
- Relevant experience
- Teamwork ability
- Leadership qualities
- Conflict resolution
- Adaptability

## 📈 Output Report

After each interview, candidates receive:

- **Overall Score** (0-100)
- **Dimension Scores** (Technical, Communication, Confidence, Behavioral)
- **Strengths Analysis** (3-5 key strengths)
- **Weakness Analysis** (3-5 areas for improvement)
- **Readiness Level** (Not Ready / Needs Practice / Job Ready)
- **Personalized Improvement Tips**
- **Video/Audio Playback** with timestamps
- **Interview Transcript**
- **Visual Analytics Dashboard**

## 🔧 Configuration

### Interview Settings
- **Duration**: 30-90 minutes (configurable)
- **Difficulty**: Easy, Medium, Hard
- **Company Type**: Startup, MNC, FAANG
- **Experience Level**: Fresher, Intermediate, Senior
- **Language**: English (extensible to other languages)

## 🤖 AI Features

### Real-time Analysis
- Live facial expression detection (Mediapipe)
- Voice emotion detection
- Confidence scoring
- Eye contact monitoring
- Posture analysis
- Speech rate and clarity metrics

### Intelligent Question Generation
- Role-based question bank
- Dynamic difficulty adjustment
- Follow-up question generation
- Context-aware responses
- Behavioral probing

### Natural Language Processing
- Speech-to-text accuracy enhancement
- Response understanding and evaluation
- Semantic similarity analysis
- Fluency and clarity assessment

## 🔐 Security & Privacy

- End-to-end encryption for video/audio
- Secure API with JWT authentication
- Data encryption at rest and in transit
- GDPR compliant data handling
- Session-based access control
- Secure credential management

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh token

### Interview Management
- `POST /api/interviews/start` - Start new interview
- `GET /api/interviews/:id` - Get interview details
- `POST /api/interviews/:id/answer` - Submit answer
- `POST /api/interviews/:id/end` - End interview
- `GET /api/interviews/results/:id` - Get interview results

### Analytics
- `GET /api/analytics/dashboard` - User dashboard
- `GET /api/analytics/history` - Interview history
- `GET /api/analytics/performance` - Performance metrics

See [API.md](docs/API.md) for complete API documentation.

## 🤝 Contributing

Contributions are welcome! Please follow:
1. Create a feature branch
2. Commit changes with clear messages
3. Submit a pull request
4. Ensure all tests pass

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

For issues and questions:
- 📧 Email: support@ai-mock-interview.com
- 💬 Discord: [Join our community](https://discord.gg/example)
- 📖 Docs: [Full documentation](docs/)

## 🎯 Roadmap

- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Enterprise SSO integration
- [ ] Advanced AI avatar customization
- [ ] Team/batch interview management
- [ ] Interview templates
- [ ] Candidate comparison analytics
- [ ] Integration with ATS systems

---

**Built with ❤️ for better interview preparation**
