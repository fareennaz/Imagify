import userModel from '../models/userModel.js'

import {
  generateAIImage
} from '../services/imageService.js'

import {
  saveGeneratedImage
} from '../services/imageHistoryService.js'


export const generateImage = async (req, res) => {

  const { prompt } = req.body || {}

  // Validate prompt

  if (
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    prompt.trim().length > 2048
  ) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid image prompt'
    })
  }

  let user

  try {

    // Reserve one credit atomically

    user = await userModel.findOneAndUpdate(
      {
        _id: req.userId,
        creditBalance: { $gte: 1 }
      },
      {
        $inc: { creditBalance: -1 }
      },
      {
        returnDocument: 'after'
      }
    ).select('creditBalance')

    if (!user) {
      return res.status(402).json({
        success: false,
        message: 'Insufficient credits or account unavailable'
      })
    }

  } catch (error) {

    console.error(
      'Credit reservation error:',
      error.name
    )

    return res.status(500).json({
      success: false,
      message: 'Unable to process credits'
    })
  }

  let image

  try {

    // Generate real AI image

    image = await generateAIImage(prompt)

  } catch (error) {

    console.error(
      'Image generation failed:',
      error.message
    )

    try {

      // Refund credit if generation fails

      const refundedUser =
        await userModel.findByIdAndUpdate(
          req.userId,
          {
            $inc: { creditBalance: 1 }
          },
          {
            returnDocument: 'after'
          }
        ).select('creditBalance')

      if (!refundedUser) {
        throw new Error(
          'Account unavailable for refund'
        )
      }

      return res.status(502).json({
        success: false,
        message: 'Image generation failed. Credit refunded.',
        creditBalance: refundedUser.creditBalance
      })

    } catch (refundError) {

      console.error(
        'Credit refund failed:',
        refundError.name
      )

      return res.status(500).json({
        success: false,
        message: 'Image generation failed and credit refund could not be confirmed'
      })
    }
  }

  // Save successfully generated image to gallery

  let historySaved = false
  let historyMessage = ''
  let imageId = null

  try {

    const history = await saveGeneratedImage({

      userId: req.userId,
      prompt,
      image
    })

    historySaved = history.saved

    if (history.saved) {

      imageId = history.imageId

      historyMessage =
        'Image saved to your gallery'

    } else {

      historyMessage =
        'Gallery is full. Download your image or delete an older saved image.'

    }

  } catch (error) {

    console.error(
      'Image history storage failed:',
      error.name
    )

    historyMessage =
      'Image generated successfully but could not be saved to gallery.'
  }

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({

    success: true,

    message: 'Image generated successfully',

    resultImage: image,

    creditBalance: user.creditBalance,

    historySaved,

    historyMessage,

    imageId
  })
}