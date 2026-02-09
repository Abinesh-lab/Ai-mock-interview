import { Router, Request, Response } from 'express'
import { body, validationResult } from 'express-validator'
import User from '../models/User'
import { generateToken, authenticateToken } from '../middleware/auth'

const router = Router()

// Register
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').notEmpty(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { email, password, name } = req.body

      // Check if user exists
      const existingUser = await User.findOne({ email })
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' })
      }

      // Create new user
      const user = new User({ email, password, name })
      await user.save()

      // Generate token
      const token = generateToken(user._id.toString())

      res.status(201).json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      })
    } catch (error: any) {
      res.status(500).json({ message: error.message })
    }
  }
)

// Login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { email, password } = req.body

      // Find user
      const user = await User.findOne({ email }).select('+password')
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' })
      }

      // Verify password
      const isValidPassword = await user.comparePassword(password)
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' })
      }

      // Generate token
      const token = generateToken(user._id.toString())

      res.json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      })
    } catch (error: any) {
      res.status(500).json({ message: error.message })
    }
  }
)

// Get Profile
router.get('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
})

// Logout
router.post('/logout', authenticateToken, (req: Request, res: Response) => {
  // In a stateless JWT setup, logout is handled client-side by removing the token
  res.json({ success: true, message: 'Logged out successfully' })
})

export default router
