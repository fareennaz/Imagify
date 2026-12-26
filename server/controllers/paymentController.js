import transactionModel from '../models/transactionModel.js'
import userModel from '../models/userModel.js'
import { createPaymentSession } from '../services/paymentService.js'

// Server-controlled credit packages
const plans = {

  basic: {
    name: 'Basic',
    credits: 100,
    amountMinor: 1000
  },

  advanced: {
    name: 'Advanced',
    credits: 500,
    amountMinor: 5000
  },

  business: {
    name: 'Business',
    credits: 5000,
    amountMinor: 25000
  }
}

// Create payment order
export const createPaymentOrder = async (req, res) => {

  let transaction

  try {

    const { planId } = req.body || {}

    if (
      typeof planId !== 'string' ||
      !Object.hasOwn(plans, planId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credit package'
      })
    }

    const user = await userModel.findById(req.userId)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      })
    }

    const plan = plans[planId]

    // Save transaction in MongoDB
    transaction = await transactionModel.create({

      userId: req.userId,

      planId,

      credits: plan.credits,

      amountMinor: plan.amountMinor,

      currency: 'USD',

      provider: 'safepay',

      environment: 'sandbox',

      status: 'creating'
    })

    // Create Safepay payment session
    const payment = await createPaymentSession(transaction)

    transaction.trackerToken = payment.trackerToken

    transaction.status = 'pending'

    await transaction.save()

    res.set('Cache-Control', 'no-store')

    return res.status(201).json({

      success: true,

      message: 'Payment order created successfully',

      orderId: transaction._id.toString(),

      checkoutUrl: payment.checkoutUrl,

      plan: plan.name,

      credits: plan.credits,

      amountMinor: plan.amountMinor,

      currency: transaction.currency
    })

  } catch (error) {

    console.error('Payment order error:', error.name)

    if (transaction) {
      try {

        transaction.status = 'creation_failed'

        await transaction.save()

      } catch (saveError) {

        console.error(
          'Transaction update failed:',
          saveError.name
        )
      }
    }

    return res.status(502).json({
      success: false,
      message: 'Unable to create payment order'
    })
  }
}