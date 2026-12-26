import mongoose from 'mongoose'

const limits = {
  registration: 10,
  generation: 20
}

export const reservePublicUsage = async (type) => {

  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.RENDER === 'true'

  // Do not restrict local development

  if (!isProduction) {
    return true
  }

  const limit = limits[type]

  if (!limit) {
    throw new Error('Invalid usage limit type')
  }

  const day = new Date()
    .toISOString()
    .slice(0, 10)

  const id = `${type}:${day}`

  const collection =
    mongoose.connection.db.collection(
      'public_usage_limits'
    )

  const filter = {
    _id: id,
    count: { $lt: limit }
  }

  const update = {
    $inc: { count: 1 }
  }

  try {

    const result = await collection.updateOne(
      filter,
      update,
      { upsert: true }
    )

    return (
      result.modifiedCount === 1 ||
      result.upsertedCount === 1
    )

  } catch (error) {

    if (error.code !== 11000) {
      throw error
    }

    // Handle concurrent requests safely

    const result = await collection.updateOne(
      filter,
      update
    )

    return result.modifiedCount === 1
  }
}