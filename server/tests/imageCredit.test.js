import 'dotenv/config'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

import connectDB from '../config/mongodb.js'
import userModel from '../models/userModel.js'
import { generateImage } from '../controllers/imageController.js'

// Create isolated temporary test account
const createTestUser = async (credits) => {
  return userModel.create({
    name: 'Temporary Credit Test User',
    email: `credit-test-${randomUUID()}@example.com`,
    password: await bcrypt.hash(randomUUID(), 12),
    creditBalance: credits
  })
}

// Simulated Express response
const createResponse = () => ({
  statusCode: 200,
  body: null,

  status(code) {
    this.statusCode = code
    return this
  },

  json(data) {
    this.body = data
    return this
  },

  set() {
    return this
  }
})

test('Image credit management', async (t) => {

  await connectDB()

  t.after(async () => {
    await mongoose.disconnect()
  })

  // Simulate AI service failure in this test process only
  process.env.CLOUDFLARE_API_TOKEN = ''

  // Test Case 1
  await t.test('Reject generation with zero credits', async () => {

    const user = await createTestUser(0)

    try {
      const req = {
        userId: user._id.toString(),
        body: {
          prompt: 'A beautiful mountain landscape'
        }
      }

      const res = createResponse()

      await generateImage(req, res)

      assert.equal(res.statusCode, 402)
      assert.equal(res.body.success, false)

      const updatedUser = await userModel.findById(user._id)

      assert.equal(updatedUser.creditBalance, 0)

      console.log('PASS: Generation rejected with zero credits')
      console.log('PASS: Credit balance remains zero')

    } finally {
      await userModel.deleteOne({ _id: user._id })
    }
  })

  // Test Case 2
  await t.test('Refund credit when generation fails', async () => {

    const user = await createTestUser(1)

    try {
      const req = {
        userId: user._id.toString(),
        body: {
          prompt: 'A beautiful futuristic city'
        }
      }

      const res = createResponse()

      await generateImage(req, res)

      assert.equal(res.statusCode, 502)
      assert.equal(res.body.success, false)
      assert.equal(res.body.creditBalance, 1)

      const updatedUser = await userModel.findById(user._id)

      assert.equal(updatedUser.creditBalance, 1)

      console.log('PASS: AI generation failure handled')
      console.log('PASS: Reserved credit refunded')

    } finally {
      await userModel.deleteOne({ _id: user._id })
    }
  })
})