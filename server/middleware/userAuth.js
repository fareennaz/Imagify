import jwt from 'jsonwebtoken'

const userAuth = (req, res, next) => {
  const authorization = req.headers.authorization

  const match = authorization?.match(/^Bearer\s+(\S+)$/i)

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    })
  }

  try {
    const decoded = jwt.verify(
      match[1],
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    )

    if (
      typeof decoded.id !== 'string' ||
      !/^[a-f0-9]{24}$/i.test(decoded.id)
    ) {
      throw new Error('Invalid user ID')
    }

    req.userId = decoded.id

    next()

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }
}

export default userAuth