import express from 'express'

import userAuth from '../middleware/userAuth.js'

import {
    createPaymentOrder
} from '../controllers/paymentController.js'

import {
    verifyPayment
} from '../controllers/paymentVerificationController.js'


const paymentRouter = express.Router()

paymentRouter.post(
    '/create-order',
    userAuth,
    createPaymentOrder
)

paymentRouter.post(
    '/verify',
    userAuth,
    verifyPayment
)

export default paymentRouter