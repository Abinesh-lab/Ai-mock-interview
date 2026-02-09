import mongoose from 'mongoose'
import User from '../src/models/User'
import { connectDB } from '../src/config/database'

async function createAdminUser() {
  try {
    await connectDB()

    const adminEmail = 'admin@aimock.com'
    const adminPassword = 'admin123'
    const adminName = 'Admin User'

    // Check if admin already exists
    let admin = await User.findOne({ email: adminEmail })

    if (admin) {
      // Update to admin role if not already
      if (admin.role !== 'admin') {
        admin.role = 'admin'
        await admin.save()
        console.log(`✅ Existing user ${adminEmail} updated to admin role`)
      } else {
        console.log(`ℹ️ Admin user already exists: ${adminEmail}`)
      }
    } else {
      // Create new admin user
      admin = new User({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      })
      await admin.save()
      console.log(`✅ Admin user created successfully!`)
    }

    console.log(`
╔════════════════════════════════════════════╗
║          ADMIN LOGIN CREDENTIALS           ║
╠════════════════════════════════════════════╣
║  Email:    admin@aimock.com                ║
║  Password: admin123                        ║
╚════════════════════════════════════════════╝
    `)

    process.exit(0)
  } catch (error) {
    console.error('Error creating admin:', error)
    process.exit(1)
  }
}

createAdminUser()
