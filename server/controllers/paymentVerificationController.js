import mongoose from 'mongoose'

import transactionModel from '../models/transactionModel.js'

import userModel from '../models/userModel.js'

import {
    verifySafepayPayment
} from '../services/paymentVerificationService.js'


export const verifyPayment = async (req, res) => {

    res.set('Cache-Control', 'no-store')

    try {

        const { orderId } = req.body || {}

        // Validate order ID

        if (
            typeof orderId !== 'string' ||
            !/^[a-fA-F0-9]{24}$/.test(orderId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment order ID'
            })
        }

        // Find authenticated user's payment order

        const order = await transactionModel.findOne({
            _id: orderId,
            userId: req.userId,
            provider: 'safepay',
            environment: 'sandbox'
        })

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Payment order not found'
            })
        }

        // Handle previously verified payments

        if (order.status === 'paid') {

            const user = await userModel
                .findById(req.userId)
                .select('creditBalance')

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                })
            }

            return res.status(200).json({
                success: true,
                message: 'Payment already verified',
                status: 'paid',
                alreadyVerified: true,
                creditsAdded: 0,
                creditBalance: user.creditBalance
            })
        }

        // Only pending orders can be verified

        if (order.status !== 'pending') {
            return res.status(409).json({
                success: false,
                message: 'Payment order is not payable'
            })
        }

        // Verify payment directly with Safepay

        const verification = await verifySafepayPayment(order)

        if (!verification.verified) {
            return res.status(409).json({
                success: false,
                message: 'Payment has not been completed',
                status: 'pending'
            })
        }

        // Atomic database transaction

        const result = await mongoose.connection.transaction(
            async (session) => {

                // Claim payment only if it is still pending

                const updatedTransaction =
                    await transactionModel.findOneAndUpdate(
                        {
                            _id: order._id,
                            userId: req.userId,
                            trackerToken: order.trackerToken,
                            provider: 'safepay',
                            environment: 'sandbox',
                            status: 'pending'
                        },
                        {
                            $set: {
                                status: 'paid',
                                paidAt: new Date()
                            }
                        },
                        {
                            session,
                            returnDocument: 'after'
                        }
                    )

                // Handle simultaneous duplicate requests

                if (!updatedTransaction) {

                    const existingTransaction =
                        await transactionModel.findOne({
                            _id: order._id,
                            userId: req.userId,
                            trackerToken: order.trackerToken,
                            status: 'paid'
                        }).session(session)

                    if (!existingTransaction) {
                        throw new Error(
                            'Payment order is no longer payable'
                        )
                    }

                    const existingUser = await userModel
                        .findById(req.userId)
                        .select('creditBalance')
                        .session(session)

                    if (!existingUser) {
                        throw new Error('User not found')
                    }

                    return {
                        alreadyVerified: true,
                        creditsAdded: 0,
                        creditBalance: existingUser.creditBalance
                    }
                }

                // Add purchased credits

                const updatedUser =
                    await userModel.findByIdAndUpdate(
                        updatedTransaction.userId,
                        {
                            $inc: {
                                creditBalance:
                                    updatedTransaction.credits
                            }
                        },
                        {
                            session,
                            returnDocument: 'after'
                        }
                    ).select('creditBalance')

                if (!updatedUser) {
                    throw new Error('User not found')
                }

                return {
                    alreadyVerified: false,
                    creditsAdded: updatedTransaction.credits,
                    creditBalance: updatedUser.creditBalance
                }

            }
        )

        return res.status(200).json({
            success: true,
            message: result.alreadyVerified
                ? 'Payment already verified'
                : 'Payment verified successfully',
            status: 'paid',
            alreadyVerified: result.alreadyVerified,
            creditsAdded: result.creditsAdded,
            creditBalance: result.creditBalance
        })

    } catch (error) {

        console.error(
            'Payment verification error:',
            error.name
        )

        return res.status(502).json({
            success: false,
            message: 'Unable to verify payment'
        })
    }
}