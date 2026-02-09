# 🚀 Quick Reference Guide

## 📋 Essential Commands

### Installation & Setup
```bash
# Install all dependencies
npm run install-all

# Or install separately
cd frontend && npm install
cd ../backend && npm install
```

### Development
```bash
# Start both frontend and backend
npm run dev

# Start frontend only
npm run dev:frontend

# Start backend only
npm run dev:backend
```

### Build
```bash
# Build both
npm run build

# Build frontend only
npm run build:frontend

# Build backend only
npm run build:backend
```

### Testing
```bash
# Run all tests
npm test

# Frontend tests
npm run test:frontend

# Backend tests
npm run test:backend
```

---

## 🔐 Authentication Flow

### Register
```
User → Register Form → API → DB → JWT Token → Store
```

### Login
```
User → Login Form → API → DB → JWT Token → Store
```

### Protected Routes
```
Request → Auth Middleware → Check Token → Route Handler → Response
```

---

## 🎤 Interview Flow

```
1. Dashboard
   ↓
2. Configure Settings (Role, Difficulty, Duration)
   ↓
3. Start Interview
   ↓
4. AI Greets (TTS)
   ↓
5. User Answers (STT)
   ↓
6. AI Analyzes
   ↓
7. Next Question
   ↓
8. Repeat Steps 5-7
   ↓
9. End Interview
   ↓
10. Generate Report
    ↓
11. Display Results
```

---

## 📊 Evaluation Scoring

### Dimensions Evaluated
| Dimension | Weight | Score |
|-----------|--------|-------|
| Technical | 30% | 0-100 |
| Communication | 25% | 0-100 |
| Confidence | 25% | 0-100 |
| Behavioral | 20% | 0-100 |

### Overall Score Calculation
```
Overall = (Technical × 0.30) + (Communication × 0.25) + 
          (Confidence × 0.25) + (Behavioral × 0.20)
```

### Readiness Levels
- **Not Ready**: Score < 60
- **Needs Practice**: Score 60-79
- **Job Ready**: Score ≥ 80

---

## 🛠 API Quick Reference

### Base URL
```
http://localhost:5000/api
```

### Common Endpoints

#### Authentication
```
POST   /auth/register      - Create account
POST   /auth/login         - Login user
GET    /auth/profile       - Get user info
POST   /auth/logout        - Logout
```

#### Interviews
```
POST   /interviews/start            - Start interview
GET    /interviews/:id              - Get interview
POST   /interviews/:id/answer       - Submit answer
POST   /interviews/:id/end          - End interview
GET    /interviews/:id/results      - Get results
GET    /interviews                  - Get history
```

#### Analytics
```
GET    /analytics/dashboard         - Dashboard stats
GET    /analytics/performance       - Performance metrics
```

---

## 🔑 Environment Variables

### Frontend (.env.local)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_OPENAI_API_KEY=sk-...
```

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-mock-interview
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-...
```

---

## 📱 Supported Roles & Questions

### Roles
- Java Developer (6 questions)
- Full Stack Developer (6 questions)
- MERN Stack (6 questions)
- Data Analyst (6 questions)
- Fresher (6 questions)

### Interview Rounds
1. Introduction - Self-introduction
2. Technical - Role-based questions
3. Problem-Solving - Real-world scenarios
4. Behavioral - Soft skills
5. Stress - Pressure questions
6. Closing - Candidate questions

---

## 🎥 Technical Requirements

### Browser
- Chrome/Firefox/Safari (latest)
- WebRTC support
- Web Speech API support
- Microphone access
- Camera access

### System
- Node.js 16+
- MongoDB (local or cloud)
- npm or yarn
- 2GB RAM minimum
- Good internet connection

---

## 🐛 Troubleshooting

### Port Issues
```bash
# Change port in .env
PORT=5001
```

### Database Connection
```bash
# Check MongoDB is running
mongod

# Or use MongoDB Atlas
# Update MONGODB_URI in .env
```

### Missing Dependencies
```bash
# Reinstall
npm run install-all

# Clear cache and reinstall
rm -rf node_modules
npm cache clean --force
npm install
```

### API Not Responding
```bash
# Check backend is running
# Verify API_URL in frontend .env
# Check CORS configuration
```

### Camera/Microphone Issues
```bash
# Browser permissions
# Check system settings
# Try different browser
# Restart browser
```

---

## 📚 File Locations Reference

### Important Backend Files
- `src/index.ts` - Server start point
- `src/models/User.ts` - User model
- `src/models/Interview.ts` - Interview model
- `src/routes/interviewRoutes.ts` - Main interview logic

### Important Frontend Files
- `src/App.tsx` - Main app component
- `src/pages/InterviewPage.tsx` - Interview interface
- `src/pages/ResultsPage.tsx` - Results display
- `src/services/api.ts` - API calls
- `src/store/slices/interviewSlice.ts` - Interview state

---

## 🔄 Common Development Tasks

### Add New Question
```
File: backend/src/routes/interviewRoutes.ts
Update INTERVIEW_QUESTIONS object
```

### Add New Page
```
1. Create page component in frontend/src/pages/
2. Import in frontend/src/App.tsx
3. Add route in Routes component
```

### Add New API Endpoint
```
1. Create route in backend/src/routes/
2. Import in backend/src/index.ts
3. Update frontend/src/services/api.ts
```

### Modify Score Calculation
```
File: backend/src/routes/interviewRoutes.ts
Update evaluation prompt in /interviews/:id/end
```

---

## 📈 Performance Tips

### Frontend
- Use Redux DevTools for debugging
- Enable source maps for development
- Use React DevTools browser extension
- Check Network tab for API calls

### Backend
- Enable query logging in MongoDB
- Use indexed fields
- Monitor memory usage
- Check error logs

### General
- Clear browser cache
- Restart servers
- Check network connection
- Verify API keys

---

## 🚀 Deployment Checklist

- [ ] Update environment variables
- [ ] Test all features locally
- [ ] Run build commands
- [ ] Check for console errors
- [ ] Test API endpoints
- [ ] Verify database connection
- [ ] Test authentication flow
- [ ] Test interview workflow
- [ ] Check performance
- [ ] Deploy frontend
- [ ] Deploy backend
- [ ] Verify production URLs
- [ ] Monitor logs

---

## 📞 Getting Help

1. Check [GETTING_STARTED.md](GETTING_STARTED.md)
2. Read [docs/SETUP.md](docs/SETUP.md)
3. Review [docs/API.md](docs/API.md)
4. Check [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
5. Look in [CONTRIBUTING.md](CONTRIBUTING.md)

---

## 🎯 Next Steps

1. **Local Development**
   - Run `npm run install-all`
   - Run `npm run dev`
   - Register account
   - Take mock interview

2. **Customization**
   - Add your questions
   - Modify scoring
   - Update UI/branding
   - Add features

3. **Deployment**
   - Setup deployment platform
   - Configure environment variables
   - Deploy frontend and backend
   - Setup domain
   - Enable SSL

4. **Monitoring**
   - Setup error tracking
   - Monitor performance
   - Check logs regularly
   - Gather user feedback

---

**Happy coding! 🎉**
