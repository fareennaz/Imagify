import express from 'express'

import {
  registerUser,
  loginUser
} from '../controllers/userController.js'

import {
  getUserCredits
} from '../controllers/creditController.js'

import userAuth from '../middleware/userAuth.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)

userRouter.post('/login', loginUser)

userRouter.get('/credits', userAuth, getUserCredits)

export default userRouter