import imageHistoryModel, {
    MAX_IMAGE_BYTES,
    MAX_HISTORY_IMAGES
} from '../models/imageHistoryModel.js'

// Detect supported image formats

const detectContentType = (buffer) => {

    // JPEG

    if (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return 'image/jpeg'
    }

    // PNG

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([
                137, 80, 78, 71,
                13, 10, 26, 10
            ])
        )
    ) {
        return 'image/png'
    }

    // WEBP

    if (
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
        return 'image/webp'
    }

    throw new Error('Unsupported image format')
}

// Convert Base64 image into binary data

const decodeImage = (image) => {

    if (typeof image !== 'string') {
        throw new Error('Invalid image data')
    }

    const match = image.match(
        /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/
    )

    if (!match) {
        throw new Error('Invalid image data URL')
    }

    const base64 = match[1]

    if (
        base64.length >
        Math.ceil(MAX_IMAGE_BYTES / 3) * 4
    ) {
        throw new Error('Image exceeds storage limit')
    }

    const buffer = Buffer.from(base64, 'base64')

    if (
        !buffer.length ||
        buffer.length > MAX_IMAGE_BYTES ||
        buffer.toString('base64').replace(/=+$/, '') !==
            base64.replace(/=+$/, '')
    ) {
        throw new Error('Invalid image size or encoding')
    }

    return {
        buffer,
        contentType: detectContentType(buffer)
    }
}

// Save successfully generated image

export const saveGeneratedImage = async ({
    userId,
    prompt,
    image
}) => {

    const {
        buffer,
        contentType
    } = decodeImage(image)

    // Ensure unique database indexes are ready

    await imageHistoryModel.init()

    // Find currently occupied gallery slots

    const existingImages = await imageHistoryModel
        .find({ userId })
        .select('slot -_id')
        .lean()

    const occupiedSlots = new Set(
        existingImages.map(item => item.slot)
    )

    // Find an available slot

    for (
        let slot = 0;
        slot < MAX_HISTORY_IMAGES;
        slot++
    ) {

        if (occupiedSlots.has(slot)) {
            continue
        }

        try {

            const savedImage =
                await imageHistoryModel.create({

                    userId,
                    slot,
                    prompt: prompt.trim(),
                    imageData: buffer,
                    contentType,
                    provider: 'cloudflare',
                    model: 'FLUX.1 Schnell'
                })

            console.log(
                'Generated image saved to history'
            )

            return {
                saved: true,
                imageId: savedImage._id.toString()
            }

        } catch (error) {

            // Another concurrent request occupied this slot

            if (error.code === 11000) {
                continue
            }

            throw error
        }
    }

    // Gallery is full

    return {
        saved: false,
        reason: 'gallery_full'
    }
}