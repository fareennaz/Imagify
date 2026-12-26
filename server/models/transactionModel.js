import mongoose from 'mongoose'

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    planId: {
      type: String,
      required: true
    },

    credits: {
      type: Number,
      required: true,
      min: 1
    },

    amountMinor: {
      type: Number,
      required: true,
      min: 1
    },

    currency: {
      type: String,
      default: 'USD',
      enum: ['USD']
    },

    provider: {
      type: String,
      default: 'safepay'
    },

    environment: {
      type: String,
      default: 'sandbox',
      enum: ['sandbox']
    },

    trackerToken: {
      type: String,
      unique: true,
      sparse: true
    },

    status: {
      type: String,
      enum: [
        'creating',
        'pending',
        'paid',
        'creation_failed',
        'cancelled'
      ],
      default: 'creating'
    },

    paidAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
)

const transactionModel =
  mongoose.models.Transaction ||
  mongoose.model('Transaction', transactionSchema)

export default transactionModel