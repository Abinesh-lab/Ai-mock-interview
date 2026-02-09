# Getting Started with AI Mock Interview

## Quick Start (5 minutes)

### Step 1: Prerequisites
- Node.js 16+ installed
- MongoDB running locally or MongoDB Atlas account

### Step 2: Clone & Setup

```bash
cd ai-mock-interview
```

### Step 3: Configure Environment

Create `.env` in backend folder:
```
MONGODB_URI=mongodb://localhost:27017/ai-mock-interview
OPENAI_API_KEY=sk-your-key-here
JWT_SECRET=your-secret-key
```

Create `.env.local` in frontend folder:
```
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 4: Install & Run

```bash
npm run install-all
npm run dev
```

Visit http://localhost:3000

## Project Structure

```
ai-mock-interview/
├── frontend/              # React application
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API & utility services
│   │   ├── store/        # Redux store
│   │   └── App.tsx       # Main app component
│   └── package.json
│
├── backend/              # Node.js/Express server
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── models/       # Database models
│   │   ├── middleware/   # Express middleware
│   │   └── index.ts      # Server entry point
│   └── package.json
│
└── docs/                 # Documentation
    ├── API.md            # API reference
    ├── SETUP.md          # Setup guide
    └── ARCHITECTURE.md   # System architecture
```

## Features Overview

### Core Features
✅ Real-time video and audio streaming
✅ AI interviewer with natural language
✅ Live speech-to-text conversion
✅ Facial expression and confidence analysis
✅ Dynamic difficulty adaptation
✅ Comprehensive performance scoring
✅ Detailed feedback reports

### Interview Rounds
1. Introduction - Greet and self-intro
2. Technical - Role-specific questions
3. Problem-Solving - Real-world scenarios
4. Behavioral - Soft skills assessment
5. Stress - Pressure-based evaluation
6. Closing - Q&A and wrap-up

### Supported Roles
- Java Developer
- Full Stack Developer
- MERN Stack Developer
- Data Analyst
- Fresher

## Key Technologies

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Redux for state management
- WebRTC for video/audio
- Mediapipe for facial analysis
- Web Speech API for voice

### Backend
- Node.js with Express
- MongoDB for data storage
- OpenAI GPT-4 for AI
- JWT for authentication
- TypeScript for type safety

## First Interview Setup

1. **Register Account**
   - Go to localhost:3000
   - Click "Register"
   - Create account with email and password

2. **Choose Interview Settings**
   - Select job role (e.g., Java Developer)
   - Pick difficulty level (Easy/Medium/Hard)
   - Choose duration (30/45/60/90 minutes)

3. **Prepare Environment**
   - Ensure good lighting
   - Check microphone and webcam
   - Quiet background recommended
   - Professional attire

4. **Start Interview**
   - Click "Start Interview"
   - Allow camera/microphone access
   - Listen to AI interviewer
   - Answer questions clearly

5. **Review Results**
   - Get detailed performance report
   - View dimension-wise scores
   - Review strengths & weaknesses
   - Download report

## Common Issues & Solutions

### Port Already in Use
```bash
# Change port in .env
PORT=5001
```

### MongoDB Connection Failed
- Ensure MongoDB is running: `mongod`
- Or use MongoDB Atlas (cloud)
- Update connection string in .env

### Camera/Microphone Not Working
- Check browser permissions
- Try different browser
- Ensure no other app is using camera

### OpenAI API Errors
- Verify API key in .env
- Check API credits/quota
- Review usage limits

## Development Tips

### Frontend
- Hot reload on file changes
- Use Redux DevTools for debugging
- Check browser console for errors
- Use Chrome DevTools for inspection

### Backend
- Watch mode: `npm run dev`
- Check terminal logs for errors
- Use Postman for API testing
- Database queries can be logged

## Testing the System

### Test Login Flow
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test Interview Flow
```bash
# Start interview
curl -X POST http://localhost:5000/api/interviews/start \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "Java Developer",
    "difficulty": "Medium",
    "duration": 45
  }'
```

## Next Steps

1. **Customize Questions**
   - Update question sets in interviewRoutes.ts
   - Add company-specific questions
   - Create role templates

2. **Improve Analysis**
   - Enhance emotion detection
   - Add more facial expressions
   - Improve response evaluation

3. **Add Features**
   - User profiles and preferences
   - Interview history and analytics
   - Progress tracking
   - Peer comparison

4. **Deploy**
   - Deploy frontend to Vercel
   - Deploy backend to Heroku/Railway
   - Setup domain and SSL
   - Configure production environment

## Resources

- [React Documentation](https://react.dev)
- [Express Guide](https://expressjs.com)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [OpenAI API](https://platform.openai.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Redux Documentation](https://redux.js.org)

## Support

- 📖 Check [API.md](docs/API.md) for endpoint documentation
- 🏗️ See [ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design
- 🔧 Read [SETUP.md](docs/SETUP.md) for detailed setup
- 💬 Open an issue for bugs or feature requests

## License

MIT License - Feel free to use this project as a template for your own applications.

---

Happy interviewing! 🚀
