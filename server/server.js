import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'

import connectDB from './config/mongodb.js'

import userRouter from './routes/userRoutes.js'
import imageRouter from './routes/imageRoutes.js'
import paymentRouter from './routes/paymentRoutes.js'

import userModel from './models/userModel.js'
import transactionModel from './models/transactionModel.js'
import imageHistoryModel from './models/imageHistoryModel.js'


const PORT = process.env.PORT || 4000

const isRender = process.env.RENDER === 'true'

const isProduction =
  process.env.NODE_ENV === 'production' || isRender

const CLIENT_URL = (
  process.env.CLIENT_URL ||
  (isProduction ? '' : 'http://localhost:5173')
).trim().replace(/\/+$/, '')

const app = express()


// ======================================
// SECURITY CONFIGURATION
// ======================================

app.disable('x-powered-by')

// Render reverse proxy configuration

if (isRender) {
  app.set('trust proxy', 1)
}

// Helmet security headers

app.use(
  helmet({
    strictTransportSecurity: isProduction
      ? undefined
      : false
  })
)

// CORS configuration

app.use(
  cors({
    origin: CLIENT_URL,
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization'
    ]
  })
)


// ======================================
// RATE LIMITING
// ======================================

// General API protection

const apiLimiter = rateLimit({

  windowMs: 60 * 1000,

  limit: 200,

  standardHeaders: 'draft-7',

  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many requests. Please try again shortly.'
  }
})

// Registration and login protection

const authLimiter = rateLimit({

  windowMs: 15 * 60 * 1000,

  limit: 30,

  standardHeaders: 'draft-7',

  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.'
  }
})

// AI generation protection

const imageLimiter = rateLimit({

  windowMs: 60 * 1000,

  limit: 6,

  standardHeaders: 'draft-7',

  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many image requests. Please wait one minute.'
  }
})

// Payment API protection

const paymentLimiter = rateLimit({

  windowMs: 5 * 60 * 1000,

  limit: 30,

  standardHeaders: 'draft-7',

  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many payment requests. Please try again later.'
  }
})


// Apply API limits

app.use('/api', apiLimiter)

app.use('/api/user/register', authLimiter)

app.use('/api/user/login', authLimiter)

app.use('/api/image/generate', imageLimiter)

app.use('/api/payment', paymentLimiter)


// Limit incoming JSON request size

app.use(
  express.json({
    limit: '32kb'
  })
)


// ======================================
// API ROUTES
// ======================================

app.use('/api/user', userRouter)

app.use('/api/image', imageRouter)

// Sandbox payments remain available locally.
// Prevent public sandbox credit purchases.

if (!isProduction) {

  app.use('/api/payment', paymentRouter)

} else {

  app.use('/api/payment', (req, res) => {

    return res.status(403).json({
      success: false,
      message: 'Sandbox payments are unavailable in production'
    })
  })
}


// ======================================
// HEALTH CHECK
// ======================================

app.get('/', (req, res) => {

  const connected =
    mongoose.connection.readyState === 1

  res.status(connected ? 200 : 503).json({

    success: connected,

    message: 'Imagify API is running',

    database: connected
      ? 'Connected'
      : 'Disconnected'
  })
})


// ======================================
// UNKNOWN ROUTES
// ======================================

app.use((req, res) => {

  return res.status(404).json({

    success: false,

    message: 'API endpoint not found'

  })
})


// ======================================
// GLOBAL ERROR HANDLING
// ======================================

app.use((error, req, res, next) => {

  if (res.headersSent) {
    return next(error)
  }

  if (error.type === 'entity.too.large') {

    return res.status(413).json({
      success: false,
      message: 'Request body is too large'
    })
  }

  if (error.type === 'entity.parse.failed') {

    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request'
    })
  }

  console.error(
    'Server error:',
    error.name
  )

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  })
})


// ======================================
// START SERVER
// ======================================

const startServer = async () => {

  try {

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing')
    }

    if (isProduction) {

      if (
        !CLIENT_URL ||
        new URL(CLIENT_URL).protocol !== 'https:' ||
        new URL(CLIENT_URL).origin !== CLIENT_URL
      ) {
        throw new Error(
          'A valid HTTPS CLIENT_URL is required'
        )
      }
    }

    await connectDB()

    await userModel.init()

    await transactionModel.init()

    await imageHistoryModel.init()

    app.listen(PORT, '0.0.0.0', () => {

      console.log(
        `Imagify server running on port ${PORT}`
      )

      console.log('User authentication APIs are ready')

      console.log('AI image generation API is ready')

      console.log('Image gallery APIs are ready')

      console.log(
        isProduction
          ? 'Sandbox payments disabled in production'
          : 'Safepay sandbox payment API is ready'
      )

      console.log('Helmet security headers enabled')

      console.log('API rate limiting enabled')

      console.log('Global error handling enabled')

      console.log(
        `Environment: ${
          isProduction ? 'Production' : 'Development'
        }`
      )
    })

  } catch (error) {

    console.error(
      'Server startup failed:',
      error.name
    )

    process.exit(1)
  }
}

startServer()