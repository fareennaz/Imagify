import express from 'express'

import userAuth from '../middleware/userAuth.js'

import {
    generateImage
} from '../controllers/imageController.js'

import {
    getImageHistory,
    getSavedImage,
    deleteSavedImage
} from '../controllers/galleryController.js'


const imageRouter = express.Router()

// Generate new AI image

imageRouter.post(
    '/generate',
    userAuth,
    generateImage
)

// Get user's personal image history

imageRouter.get(
    '/history',
    userAuth,
    getImageHistory
)

// Retrieve individual saved image

imageRouter.get(
    '/history/:imageId',
    userAuth,
    getSavedImage
)

// Delete saved image

imageRouter.delete(
    '/history/:imageId',
    userAuth,
    deleteSavedImage
)

export default imageRouter