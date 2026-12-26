import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'

import {
  reservePublicUsage
} from '../services/publicUsageService.js'


const createToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: '1h'
    }
  )
}


const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  creditBalance: user.creditBalance
})


// Register User

export const registerUser = async (req, res) => {

  try {

    const { name, email, password } = req.body || {}

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      })
    }

    const normalizedEmail =
      email.trim().toLowerCase()

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email'
      })
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and at most 72 bytes'
      })
    }

    const existingUser = await userModel.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Unable to register with these details'
      })
    }

    // Public registration protection

    const registrationAllowed =
      await reservePublicUsage('registration')

    if (!registrationAllowed) {
      return res.status(429).json({
        success: false,
        message: 'Daily registration limit reached. Please try again tomorrow.'
      })
    }

    // Hash user password

    const hashedPassword =
      await bcrypt.hash(password, 12)

    // Create new user

    const user = await userModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    })

    const token =
      createToken(user._id.toString())

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: publicUser(user)
    })

  } catch (error) {

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Unable to register with these details'
      })
    }

    console.error(
      'Registration error:',
      error.name
    )

    return res.status(500).json({
      success: false,
      message: 'Registration failed'
    })
  }
}


// Login User

export const loginUser = async (req, res) => {

  try {

    const { email, password } = req.body || {}

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid login details'
      })
    }

    const user = await userModel.findOne({
      email: email.trim().toLowerCase()
    }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    )

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    const token =
      createToken(user._id.toString())

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: publicUser(user)
    })

  } catch (error) {

    console.error(
      'Login error:',
      error.name
    )

    return res.status(500).json({
      success: false,
      message: 'Login failed'
    })
  }
}