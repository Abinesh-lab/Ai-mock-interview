import { Router, Request, Response } from 'express'
import Interview from '../models/Interview'
import { authenticateToken } from '../middleware/auth'

const router = Router()

// Get Dashboard Analytics
router.get('/dashboard', authenticateToken, async (req: Request, res: Response) => {
  try {
    const interviews = await Interview.find({
      userId: req.userId,
      status: 'completed',
    })

    const totalInterviews = interviews.length
    const averageScore =
      interviews.length > 0
        ? interviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) / interviews.length
        : 0

    const scoreDistribution = {
      excellent: interviews.filter((i) => (i.overallScore || 0) >= 80).length,
      good: interviews.filter((i) => (i.overallScore || 0) >= 70 && (i.overallScore || 0) < 80)
        .length,
      average: interviews.filter((i) => (i.overallScore || 0) >= 60 && (i.overallScore || 0) < 70)
        .length,
      needsWork: interviews.filter((i) => (i.overallScore || 0) < 60).length,
    }

    const roleStats: { [key: string]: number } = {}
    interviews.forEach((interview) => {
      roleStats[interview.role] = (roleStats[interview.role] || 0) + 1
    })

    res.json({
      success: true,
      analytics: {
        totalInterviews,
        averageScore: Math.round(averageScore),
        scoreDistribution,
        roleStats,
        recentInterviews: interviews.slice(0, 5),
      },
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Get Performance Metrics
router.get('/performance', authenticateToken, async (req: Request, res: Response) => {
  try {
    const interviews = await Interview.find({
      userId: req.userId,
      status: 'completed',
    })

    const dimensionAverages = {
      technical:
        interviews.length > 0
          ? Math.round(
              interviews.reduce((sum, i) => sum + (i.dimensionScores?.technical || 0), 0) /
                interviews.length
            )
          : 0,
      communication:
        interviews.length > 0
          ? Math.round(
              interviews.reduce((sum, i) => sum + (i.dimensionScores?.communication || 0), 0) /
                interviews.length
            )
          : 0,
      confidence:
        interviews.length > 0
          ? Math.round(
              interviews.reduce((sum, i) => sum + (i.dimensionScores?.confidence || 0), 0) /
                interviews.length
            )
          : 0,
      behavioral:
        interviews.length > 0
          ? Math.round(
              interviews.reduce((sum, i) => sum + (i.dimensionScores?.behavioral || 0), 0) /
                interviews.length
            )
          : 0,
    }

    res.json({
      success: true,
      performance: {
        dimensionAverages,
        totalInterviews: interviews.length,
        improvementTrend: interviews.map((i) => ({
          date: i.createdAt,
          score: i.overallScore,
        })),
      },
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

export default router
