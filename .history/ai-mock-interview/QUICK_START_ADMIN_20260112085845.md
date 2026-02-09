# Admin Video Review Feature - Quick Start Guide

## 🚀 What Was Implemented

Your project now has a complete **Admin Video Review System** that:

✅ **Automatically sends videos to admin** when an interview is completed
✅ **Admin dashboard** to view and manage pending videos
✅ **Approve/Reject functionality** with optional feedback
✅ **Real-time statistics** showing pending, approved, and rejected counts
✅ **Role-based access control** - only admins can access the admin panel

---

## 🎯 How to Use It

### Step 1: Make Someone an Admin

Open terminal and run:

```bash
cd backend
npm run make-admin admin@example.com
```

Replace `admin@example.com` with the actual email of the user you want to promote to admin.

### Step 2: Login as Admin

1. Go to http://localhost:3000/
2. Login with the admin account
3. You'll see **"Admin Panel"** link in the navigation bar (top right)

### Step 3: Review Videos

1. Click **"Admin Panel"** from the navbar
2. You'll see a dashboard with:
   - 📊 Statistics (Total, Pending, Approved, Rejected, Avg Score)
   - 📝 Two tabs: "Pending Review" and "Reviewed"
3. Click **"Review"** on any pending interview
4. In the modal:
   - View candidate info and interview scores
   - Add feedback (optional)
   - Click **"Approve"** or **"Reject"**

### Step 4: Track Reviews

- Approved interviews appear in the "Reviewed" tab
- Each review shows who marked it and when
- Statistics update in real-time

---

## 📁 Files Created

1. **Backend**
   - `backend/src/routes/adminRoutes.ts` - Admin API endpoints
   - `backend/scripts/makeAdmin.ts` - CLI tool to promote users

2. **Frontend**
   - `frontend/src/pages/AdminPage.tsx` - Admin dashboard UI

3. **Documentation**
   - `ADMIN_FEATURE.md` - Complete technical documentation
   - `IMPLEMENTATION_SUMMARY.md` - What was implemented

---

## 🧪 Testing Workflow

1. **Create 2 accounts:**
   - User A: Normal interview candidate
   - User B: Will be admin

2. **Promote User B to admin:**
   ```bash
   npm run make-admin userb@example.com
   ```

3. **User A takes an interview:**
   - Start interview → Answer questions → Complete interview
   - Video auto-sends to admin

4. **User B reviews:**
   - Login as User B
   - Click "Admin Panel"
   - Review User A's video
   - Mark as approved/rejected with feedback

---

## 🔑 Key Features

### For Users
- No extra steps needed - videos auto-submit after interview
- Can view their results while admin reviews

### For Admins
- Dashboard with all pending videos
- Quick review modal with interview details
- Add feedback for candidates
- Track approval/rejection status
- View statistics at a glance

---

## 📊 API Endpoints

All admin endpoints start with `/api/admin`:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/videos/pending` | Get all pending reviews |
| GET | `/videos/reviewed` | Get reviewed interviews |
| GET | `/videos/:id` | Get specific interview |
| POST | `/videos/:id/mark` | Approve/reject interview |
| GET | `/stats/summary` | Get statistics |

---

## 🔒 Security

✅ Only users with `role: 'admin'` can access admin features
✅ All routes require authentication token
✅ Audit trail tracks who reviewed and when
✅ No cross-user data leakage

---

## 💡 Example Scenario

```
1. User "john@example.com" takes 30-min interview
   ↓
2. Interview auto-marked "sentToAdmin: true"
3. Status: "adminReview.status: pending"
   ↓
4. Admin "admin@example.com" logs in
5. Sees 1 pending interview in dashboard
   ↓
6. Clicks "Review" button
7. Views john's interview details + AI scores
   ↓
8. Adds feedback: "Good technical skills, needs improvement in communication"
9. Clicks "Approve"
   ↓
10. Status changes to "adminReview.status: approved"
11. Admin records: "markedBy", "markedAt" timestamp
```

---

## ❓ FAQ

**Q: How do I make someone an admin?**
A: Use `npm run make-admin email@example.com`

**Q: Can I remove admin role?**
A: Not yet - can be added as a feature. For now, directly update DB.

**Q: Do candidates see the admin feedback?**
A: Not in current UI - can be added to results page.

**Q: How long does the review process take?**
A: Videos auto-submit, admin can review immediately.

---

## 📞 Support

For questions or issues:
1. Check `ADMIN_FEATURE.md` for technical details
2. Review `IMPLEMENTATION_SUMMARY.md` for what was changed
3. Check browser console for errors (F12)
4. Check backend logs in terminal

---

## ✨ What's Working Now

✅ Servers running at:
  - Frontend: http://localhost:3000/
  - Backend: http://localhost:5006/

✅ Admin feature fully implemented
✅ Database models updated
✅ All routes compiled
✅ Ready for testing!

**Happy reviewing! 🎉**
