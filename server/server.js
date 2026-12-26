import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import connectDB from './config/mongodb.js'

const PORT = process.env.PORT || 4000

const app = express()

// Middleware
app.use(express.json())

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))

// Test API
app.get('/', (req, res) => {

  const connected = mongoose.connection.readyState === 1

  res.status(connected ? 200 : 503).json({
    success: connected,
    message: 'Imagify API is running',
    database: connected ? 'Connected' : 'Disconnected'
  })
})

// Start backend after connecting database
const startServer = async () => {

  try {

    await connectDB()

    app.listen(PORT, () => {
      console.log(`Imagify server running on port ${PORT}`)
    })

  } catch (error) {

    console.error('Database connection failed:', error.name)
    process.exit(1)

  }
}

startServer()