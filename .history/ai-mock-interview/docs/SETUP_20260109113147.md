# Setup Instructions

## Prerequisites

- Node.js 16+ and npm
- MongoDB (local or cloud instance)
- OpenAI API Key
- Git

## Installation Steps

### 1. Clone the Repository

```bash
cd ai-mock-interview
```

### 2. Setup Environment Variables

Create `.env` file in the backend directory:
```bash
cp backend/.env.example backend/.env
```

Create `.env.local` file in the frontend directory:
```bash
cp frontend/.env.example frontend/.env.local
```

Edit both files with your API keys and configuration.

### 3. Install Dependencies

```bash
# Install all dependencies at once
npm run install-all

# Or manually:
cd frontend && npm install && cd ../backend && npm install
```

### 4. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**Or use MongoDB Atlas (Cloud):**
Update `MONGODB_URI` in `.env` with your connection string.

### 5. Start Development Servers

Option A: Run both simultaneously
```bash
npm run dev
```

Option B: Run separately
```bash
# Terminal 1 - Frontend
npm run dev:frontend
# Frontend runs at http://localhost:3000

# Terminal 2 - Backend
npm run dev:backend
# Backend runs at http://localhost:5000
```

### 6. Verify Setup

- Visit http://localhost:3000 in your browser
- Check http://localhost:5000/api/health for backend health

## Troubleshooting

### Port Already in Use
```bash
# Change port in .env
PORT=5001
```

### MongoDB Connection Failed
- Ensure MongoDB is running
- Check connection string in .env
- Verify network access (if using MongoDB Atlas)

### OpenAI API Errors
- Verify API key is correct
- Check API quota and billing
- Ensure API key has appropriate permissions

### CORS Issues
- Verify frontend API URL matches backend
- Check CORS configuration in backend

## Building for Production

### Frontend
```bash
cd frontend
npm run build
# Outputs to frontend/dist
```

### Backend
```bash
cd backend
npm run build
# Outputs to backend/dist
```

## Running Tests

```bash
# Run all tests
npm test

# Test frontend only
npm run test:frontend

# Test backend only
npm run test:backend
```

## Deployment

### Frontend Deployment (Vercel/Netlify)
1. Push to GitHub
2. Connect repository to Vercel/Netlify
3. Set environment variables in platform
4. Deploy

### Backend Deployment (Heroku/Railway/Render)
1. Create account on hosting platform
2. Connect GitHub repository
3. Set environment variables
4. Deploy

## Performance Optimization

### Frontend
- Enable code splitting
- Optimize images
- Use service workers for offline support
- Implement lazy loading

### Backend
- Setup database indexing
- Implement caching (Redis)
- Rate limiting
- Database query optimization

## Security Considerations

- Never commit `.env` files
- Use HTTPS in production
- Implement rate limiting
- Validate all user inputs
- Use environment variables for secrets
- Implement CORS properly
- Use helmet for security headers
- Implement JWT refresh token rotation

## Monitoring

- Setup error tracking (Sentry)
- Monitor server logs
- Track API performance
- Setup alerts for critical errors
- Monitor database performance
