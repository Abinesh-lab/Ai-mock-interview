import { Router, Request, Response } from 'express'
import Interview from '../models/Interview'
import User from '../models/User'
import { authenticateToken } from '../middleware/auth'

const router = Router()

// Middleware to check if user is admin
const isAdmin = async (req: Request, res: Response, next: Function) => {
  try {
    const user = await User.findById(req.userId)
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }
    next()
  } catch (error) {
    return res.status(500).json({ message: 'Authorization error' })
  }
}

// Get all interviews pending admin review
router.get('/videos/pending', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const interviews = await Interview.find({
      sentToAdmin: true,
      'adminReview.status': 'pending',
    })
      .populate('userId', 'name email')
      .sort({ updatedAt: -1 })

    res.json({
      success: true,
      interviews,
      count: interviews.length,
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Get all reviewed interviews
router.get('/videos/reviewed', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const interviews = await Interview.find({
      sentToAdmin: true,
      'adminReview.status': { $in: ['approved', 'rejected'] },
    })
      .populate('userId', 'name email')
      .populate('adminReview.markedBy', 'name email')
      .sort({ 'adminReview.markedAt': -1 })

    res.json({
      success: true,
      interviews,
      count: interviews.length,
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Get specific interview for admin review
router.get('/videos/:interviewId', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const interview = await Interview.findById(req.params.interviewId)
      .populate('userId', 'name email')
      .populate('adminReview.markedBy', 'name email')

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' })
    }

    res.json({
      success: true,
      interview,
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Mark interview as approved or rejected
router.post(
  '/videos/:interviewId/mark',
  authenticateToken,
  isAdmin,
  async (req: Request, res: Response) => {
    try {
      const { status, feedback } = req.body

      if (!['approved', 'rejected'].includes(status)) {
        return res
          .status(400)
          .json({ message: 'Status must be either approved or rejected' })
      }

      const interview = await Interview.findById(req.params.interviewId)

      if (!interview) {
        return res.status(404).json({ message: 'Interview not found' })
      }

      interview.adminReview = {
        status: status as 'approved' | 'rejected',
        feedback: feedback || undefined,
        markedBy: req.userId as any,
        markedAt: new Date(),
      }

      await interview.save()

      res.json({
        success: true,
        message: `Interview marked as ${status}`,
        interview,
      })
    } catch (error: any) {
      res.status(500).json({ message: error.message })
    }
  }
)

// Get admin dashboard statistics
router.get('/stats/summary', authenticateToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const totalPending = await Interview.countDocuments({
      sentToAdmin: true,
      'adminReview.status': 'pending',
    })

    const totalApproved = await Interview.countDocuments({
      sentToAdmin: true,
      'adminReview.status': 'approved',
    })

    const totalRejected = await Interview.countDocuments({
      sentToAdmin: true,
      'adminReview.status': 'rejected',
    })

    const totalInterviews = await Interview.countDocuments({ sentToAdmin: true })

    const avgScore = await Interview.aggregate([
      {
        $match: { sentToAdmin: true },
      },
      {
        $group: {
          _id: null,
          avgOverallScore: { $avg: '$overallScore' },
        },
      },
    ])

    res.json({
      success: true,
      stats: {
        totalPending,
        totalApproved,
        totalRejected,
        totalInterviews,
        avgOverallScore: avgScore[0]?.avgOverallScore || 0,
      },
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

export default router
