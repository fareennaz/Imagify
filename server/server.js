import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const PORT = process.env.PORT || 4000

const app = express()

// Middleware
app.use(express.json())

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))

// Test API
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Imagify API is working successfully!'
  })
})

// Start backend server
app.listen(PORT, () => {
  console.log(`Imagify server running on port ${PORT}`)
})