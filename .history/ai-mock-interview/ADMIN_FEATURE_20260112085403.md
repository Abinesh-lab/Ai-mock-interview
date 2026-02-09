# Admin Video Review Feature

## Overview

This feature enables automated video submission to admins upon interview completion. Admins can review, approve, or reject interview videos with detailed feedback.

## How It Works

### 1. **Interview Completion**
When a user completes an interview:
- The video/recording is automatically marked as "sent to admin"
- AI evaluation is generated
- Interview status is set to "completed"
- Admin review field is initialized with "pending" status

### 2. **Admin Dashboard**
Admins can access the admin panel at `/admin` to:
- View all pending interviews awaiting review
- See statistics (total pending, approved, rejected, average scores)
- Review individual interviews with full details
- Add feedback comments
- Mark interviews as approved or rejected

### 3. **Video Status Tracking**
Each interview has an `adminReview` object tracking:
- **status**: `pending` | `approved` | `rejected`
- **feedback**: Optional feedback from admin
- **markedBy**: Admin user ID who reviewed it
- **markedAt**: Timestamp of review

## Setup Instructions

### 1. Create Admin Users

To promote a user to admin, run:

```bash
cd backend
npm run make-admin <user-email>
```

Example:
```bash
npm run make-admin admin@example.com
```

### 2. Access Admin Panel

1. Login with an admin account
2. You'll see an "Admin Panel" link in the navigation bar
3. Click to access the admin dashboard

## Database Schema

### Interview Model Updates

```typescript
adminReview?: {
  status: 'pending' | 'approved' | 'rejected'
  feedback?: string
  markedBy?: mongoose.Types.ObjectId (User ref)
  markedAt?: Date
}
sentToAdmin?: boolean
```

### User Model Updates

```typescript
role: 'user' | 'admin' (default: 'user')
```

## API Endpoints

### Admin Routes (`/api/admin`)

#### Get Pending Interviews
```
GET /api/admin/videos/pending
Authorization: Bearer <token>
```
Returns: Array of interviews with `adminReview.status === 'pending'`

#### Get Reviewed Interviews
```
GET /api/admin/videos/reviewed
Authorization: Bearer <token>
```
Returns: Array of interviews with `adminReview.status === 'approved'` or `'rejected'`

#### Get Specific Interview
```
GET /api/admin/videos/:interviewId
Authorization: Bearer <token>
```
Returns: Single interview with full details

#### Mark Interview
```
POST /api/admin/videos/:interviewId/mark
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "approved",
  "feedback": "Great performance! Passed all requirements."
}
```

#### Admin Statistics
```
GET /api/admin/stats/summary
Authorization: Bearer <token>
```
Returns:
```json
{
  "totalPending": 5,
  "totalApproved": 12,
  "totalRejected": 3,
  "totalInterviews": 20,
  "avgOverallScore": 72.5
}
```

## Frontend Components

### AdminPage (`/admin`)
- **Pending Tab**: Shows interviews awaiting review
- **Reviewed Tab**: Shows approved/rejected interviews
- **Review Modal**: Opens for approving/rejecting with feedback
- **Statistics Dashboard**: Real-time stats on reviews

### Navigation Updates
- Admin users see "Admin Panel" link in navbar
- Only accessible to users with `role === 'admin'`

## Features

✅ **Automatic Submission**: Interviews auto-submit to admin on completion
✅ **Batch Review**: View multiple pending interviews in one place
✅ **Feedback System**: Add detailed feedback for each interview
✅ **Status Tracking**: Clearly see approval/rejection status
✅ **Statistics**: Dashboard statistics for overview
✅ **Role-Based Access**: Only admins can access admin features
✅ **Audit Trail**: Track who reviewed and when

## Example Workflow

1. **User completes interview** → Interview auto-sent to admin
2. **Admin views pending videos** → Dashboard shows pending count
3. **Admin opens interview** → Sees candidate info and scores
4. **Admin adds feedback** → Optional comments for candidate
5. **Admin marks as approved/rejected** → Status updated instantly
6. **Record maintained** → Audit trail of review

## Testing

To test the feature:

1. **Register a user** (candidate)
2. **Register another user** (future admin)
3. **Make second user admin**:
   ```bash
   cd backend
   npm run make-admin admin@example.com
   ```
4. **Start interview and complete it** (as candidate)
5. **Login as admin** → Access admin panel
6. **Review and mark interview** → See status update

## Security

- ✅ Admin access verified via middleware
- ✅ Users cannot access admin routes
- ✅ Review data includes admin audit trail
- ✅ Protected routes require authentication

## Future Enhancements

- [ ] Email notifications to candidates on approval/rejection
- [ ] Bulk operations for admins
- [ ] Interview review analytics and reports
- [ ] Custom evaluation templates
- [ ] Candidate communication through admin panel
- [ ] Export reviewed interviews to CSV/PDF
