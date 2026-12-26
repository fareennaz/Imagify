import express from 'express'
import userAuth from '../middleware/userAuth.js'
import { generateImage } from '../controllers/imageController.js'

const imageRouter = express.Router()

imageRouter.post('/generate', userAuth, generateImage)

export default imageRouter