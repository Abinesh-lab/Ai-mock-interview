import mongoose from 'mongoose'
import User from '../src/models/User'
import { connectDB } from '../src/config/database'

async function makeUserAdmin(email: string) {
  try {
    connectDB()

    const user = await User.findOne({ email })

    if (!user) {
      console.log(`User with email ${email} not found`)
      process.exit(1)
    }

    user.role = 'admin'
    await user.save()

    console.log(`✅ User ${email} is now an admin`)
    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

// Get email from command line arguments
const email = process.argv[2]

if (!email) {
  console.log('Usage: ts-node scripts/makeAdmin.ts <email>')
  process.exit(1)
}

makeUserAdmin(email)
