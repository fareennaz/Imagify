import mongoose from 'mongoose'

const connectDB = async () => {

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing')
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'imagify',
    serverSelectionTimeoutMS: 10000
  })

  console.log('MongoDB Atlas connected successfully!')
  console.log('Database: imagify')
}

export default connectDB