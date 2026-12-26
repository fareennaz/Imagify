import imageHistoryModel, {
    MAX_HISTORY_IMAGES
} from '../models/imageHistoryModel.js'

const isValidImageId = (id) => {
    return (
        typeof id === 'string' &&
        /^[a-fA-F0-9]{24}$/.test(id)
    )
}

// Get authenticated user's image history

export const getImageHistory = async (req, res) => {

    res.set('Cache-Control', 'private, no-store')

    try {

        const images = await imageHistoryModel
            .find({
                userId: req.userId
            })
            .select(
                '_id prompt contentType provider model createdAt'
            )
            .sort({
                createdAt: -1,
                _id: -1
            })
            .limit(MAX_HISTORY_IMAGES)
            .lean()

        return res.status(200).json({

            success: true,

            message: 'Image history retrieved successfully',

            total: images.length,

            limit: MAX_HISTORY_IMAGES,

            images: images.map(image => ({
                id: image._id.toString(),
                prompt: image.prompt,
                contentType: image.contentType,
                provider: image.provider,
                model: image.model,
                createdAt: image.createdAt
            }))
        })

    } catch (error) {

        console.error(
            'Gallery retrieval error:',
            error.name
        )

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve image history'
        })
    }
}

// Retrieve an individual saved image

export const getSavedImage = async (req, res) => {

    res.set('Cache-Control', 'private, no-store')

    try {

        const { imageId } = req.params

        if (!isValidImageId(imageId)) {

            return res.status(400).json({
                success: false,
                message: 'Invalid image ID'
            })
        }

        // Verify image ownership

        const image = await imageHistoryModel
            .findOne({
                _id: imageId,
                userId: req.userId
            })
            .select('+imageData')

        if (!image) {

            return res.status(404).json({
                success: false,
                message: 'Image not found'
            })
        }

        const supportedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ]

        if (
            !Buffer.isBuffer(image.imageData) ||
            !supportedTypes.includes(image.contentType)
        ) {
            throw new Error('Invalid stored image')
        }

        res.set('Content-Type', image.contentType)

        res.set('X-Content-Type-Options', 'nosniff')

        return res.status(200).send(image.imageData)

    } catch (error) {

        console.error(
            'Saved image retrieval error:',
            error.name
        )

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve saved image'
        })
    }
}

// Delete authenticated user's saved image

export const deleteSavedImage = async (req, res) => {

    res.set('Cache-Control', 'private, no-store')

    try {

        const { imageId } = req.params

        if (!isValidImageId(imageId)) {

            return res.status(400).json({
                success: false,
                message: 'Invalid image ID'
            })
        }

        // Delete only if image belongs to current user

        const result = await imageHistoryModel.deleteOne({
            _id: imageId,
            userId: req.userId
        })

        if (result.deletedCount !== 1) {

            return res.status(404).json({
                success: false,
                message: 'Image not found'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Image deleted successfully'
        })

    } catch (error) {

        console.error(
            'Image deletion error:',
            error.name
        )

        return res.status(500).json({
            success: false,
            message: 'Unable to delete image'
        })
    }
}