import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'

import connectDB from './config/mongodb.js'
import userRouter from './routes/userRoutes.js'
import imageRouter from './routes/imageRoutes.js'
import userModel from './models/userModel.js'

const PORT = process.env.PORT || 4000

const app = express()

app.use(express.json())

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
  })
)

// User Routes
app.use('/api/user', userRouter)

// Image Routes
app.use('/api/image', imageRouter)

// API Health Check
app.get('/', (req, res) => {
  const connected = mongoose.connection.readyState === 1

  res.status(connected ? 200 : 503).json({
    success: connected,
    message: 'Imagify API is running',
    database: connected ? 'Connected' : 'Disconnected'
  })
})

// Start Server
const startServer = async () => {
  try {

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing')
    }

    await connectDB()

    await userModel.init()

    app.listen(PORT, () => {
      console.log(`Imagify server running on port ${PORT}`)
      console.log('User authentication APIs are ready')
      console.log('AI image generation API is ready')
    })

  } catch (error) {

    console.error('Server startup failed:', error.name)

    process.exit(1)
  }
}

startServer()