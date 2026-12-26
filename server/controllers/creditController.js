import userModel from '../models/userModel.js'

export const getUserCredits = async (req, res) => {
  try {
    const user = await userModel.findById(
      req.userId
    ).select('creditBalance')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      })
    }

    return res.status(200).json({
      success: true,
      creditBalance: user.creditBalance
    })

  } catch (error) {
    console.error('Credit API error:', error.name)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve credits'
    })
  }
}
