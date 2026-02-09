import { Router, Request, Response } from 'express'
import Interview from '../models/Interview'
import { authenticateToken } from '../middleware/auth'
import { OpenAI } from 'openai'

const router = Router()
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-test-key-development-only',
})

// Start Interview
router.post('/start', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { role, difficulty, duration, totalQuestions = 6 } = req.body

    const interview = new Interview({
      userId: req.userId,
      role,
      difficulty,
      duration,
      status: 'in_progress',
      totalQuestions,
    })

    await interview.save()

    res.status(201).json({
      success: true,
      interviewId: interview._id,
      message: 'Interview started',
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Get Interview
router.get('/:interviewId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const interview = await Interview.findById(req.params.interviewId)

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' })
    }

    if (interview.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    res.json({
      success: true,
      interview,
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Submit Answer
router.post(
  '/:interviewId/answer',
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const { questionId, text, audioUrl, videoUrl } = req.body

      const interview = await Interview.findById(req.params.interviewId)

      if (!interview) {
        return res.status(404).json({ message: 'Interview not found' })
      }

      if (interview.userId.toString() !== req.userId) {
        return res.status(403).json({ message: 'Unauthorized' })
      }

      interview.answers.push({
        questionId,
        text,
        audioUrl,
        videoUrl,
        timestamp: Date.now(),
      })

      await interview.save()

      res.json({
        success: true,
        message: 'Answer recorded',
      })
    } catch (error: any) {
      res.status(500).json({ message: error.message })
    }
  }
)

// End Interview and Generate Results
router.post('/:interviewId/end', authenticateToken, async (req: Request, res: Response) => {
  try {
    const interview = await Interview.findById(req.params.interviewId)

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' })
    }

    if (interview.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    const { recordingUrl } = req.body || {}

    const totalQuestions = interview.totalQuestions || 6
    const answeredQuestions = interview.answers?.length || 0
    
    console.log(`End interview called - Answered: ${answeredQuestions}/${totalQuestions}`)
    
    // Allow ending even with partial answers (for demo purposes)
    // In production, you might want to enforce all questions answered
    // if (answeredQuestions < totalQuestions) {
    //   return res.status(400).json({
    //     message: `Cannot end interview: only ${answeredQuestions} of ${totalQuestions} questions answered`,
    //   })
    // }

    interview.status = 'completed'
    interview.endTime = new Date()
    if (recordingUrl) {
      interview.recordingUrl = recordingUrl
    }

    // Generate evaluation using OpenAI or mock evaluation if API key is invalid
    const transcript = interview.answers.map((a) => a.text).join('\n\n') || 'No answers provided'
    
    console.log('Generating evaluation for transcript...')

    let evaluation: any = null

    try {
      const evaluationPrompt = `
You are an expert interview evaluator. Analyze the following interview transcript and provide:
1. Overall score (0-100)
2. Scores for: Technical Skills, Communication, Confidence & Body Language, Behavioral (0-100 each)
3. 3-5 key strengths
4. 3-5 areas for improvement
5. Readiness level (Not Ready / Needs Practice / Job Ready)

Transcript:
${transcript}

Provide response in JSON format with keys: overallScore, technicalScore, communicationScore, confidenceScore, behavioralScore, strengths[], weaknesses[], readinessLevel
`

      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'user',
            content: evaluationPrompt,
          },
        ],
        temperature: 0.7,
      })

      evaluation = JSON.parse(response.choices[0].message.content || '{}')
    } catch (apiError: any) {
      console.warn('OpenAI API error, using mock evaluation:', apiError.message)
      // Generate mock evaluation for development/testing
      evaluation = {
        overallScore: 72,
        technicalScore: 70,
        communicationScore: 75,
        confidenceScore: 68,
        behavioralScore: 78,
        strengths: [
          'Good communication skills',
          'Demonstrated problem-solving ability',
          'Professional demeanor',
          'Strong interest in the role',
        ],
        weaknesses: [
          'Limited hands-on project experience',
          'Could improve technical depth',
          'More practice with edge cases needed',
        ],
        readinessLevel: 'Needs Practice',
      }
    }

    interview.overallScore = evaluation.overallScore || 0
    interview.dimensionScores = {
      technical: evaluation.technicalScore || 0,
      communication: evaluation.communicationScore || 0,
      confidence: evaluation.confidenceScore || 0,
      behavioral: evaluation.behavioralScore || 0,
    }
    interview.strengths = evaluation.strengths || []
    interview.weaknesses = evaluation.weaknesses || []
    interview.readinessLevel = evaluation.readinessLevel || 'Needs Practice'
    interview.transcript = transcript
    interview.sentToAdmin = true
    interview.adminReview = {
      status: 'pending',
      feedback: undefined,
      markedBy: undefined,
      markedAt: undefined,
    }
    if (recordingUrl) {
      interview.recordingUrl = recordingUrl
    }

    await interview.save()

    res.json({
      success: true,
      message: 'Interview ended and sent to admin for review',
      interviewId: interview._id,
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Get Interview Results
router.get('/:interviewId/results', authenticateToken, async (req: Request, res: Response) => {
  try {
    const interview = await Interview.findById(req.params.interviewId)

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' })
    }

    if (interview.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    res.json({
      success: true,
      results: {
        overallScore: interview.overallScore,
        dimensionScores: interview.dimensionScores,
        strengths: interview.strengths,
        weaknesses: interview.weaknesses,
        readinessLevel: interview.readinessLevel,
        transcript: interview.transcript,
      },
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Get Interview History
router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const interviews = await Interview.find({
      userId: req.userId,
      status: 'completed',
    }).sort({ createdAt: -1 })

    res.json({
      success: true,
      interviews,
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Alias for /history
router.get('/history', authenticateToken, async (req: Request, res: Response) => {
  try {
    const interviews = await Interview.find({
      userId: req.userId,
      status: 'completed',
    }).sort({ createdAt: -1 })

    res.json({
      success: true,
      interviews,
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

export default router
