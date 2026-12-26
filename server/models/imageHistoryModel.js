import mongoose from 'mongoose'

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024

export const MAX_HISTORY_IMAGES = 20

const imageHistorySchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    slot: {
        type: Number,
        required: true,
        min: 0,
        max: MAX_HISTORY_IMAGES - 1,
        validate: Number.isInteger
    },

    prompt: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2048
    },

    imageData: {
        type: Buffer,
        required: true,
        select: false,

        validate: {
            validator: function (value) {
                return (
                    Buffer.isBuffer(value) &&
                    value.length > 0 &&
                    value.length <= MAX_IMAGE_BYTES
                )
            },

            message: 'Invalid image data or image exceeds 4 MB'
        }
    },

    contentType: {
        type: String,
        required: true,
        enum: [
            'image/jpeg',
            'image/png',
            'image/webp'
        ]
    },

    provider: {
        type: String,
        default: 'cloudflare'
    },

    model: {
        type: String,
        default: 'FLUX.1 Schnell'
    }

}, {
    timestamps: true,
    autoIndex: true
})

// Prevent duplicate gallery slots

imageHistorySchema.index(
    {
        userId: 1,
        slot: 1
    },
    {
        unique: true
    }
)

// Efficient image history retrieval

imageHistorySchema.index({
    userId: 1,
    createdAt: -1,
    _id: -1
})

const imageHistoryModel =
    mongoose.models.ImageHistory ||
    mongoose.model(
        'ImageHistory',
        imageHistorySchema
    )

export default imageHistoryModel