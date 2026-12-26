import 'dotenv/config'

import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'

import connectDB from '../config/mongodb.js'
import userModel from '../models/userModel.js'

import {
  reservePublicUsage
} from '../services/publicUsageService.js'

import {
  registerUser
} from '../controllers/userController.js'

import {
  generateImage
} from '../controllers/imageController.js'


let passed = 0

const pass = (message) => {
  passed++
  console.log(`PASS ${passed}: ${message}`)
}


// Simulate Express response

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


const runTests = async () => {

  const testId = randomUUID()

  const email =
    `usage-${testId}@example.com`

  const blockedEmail =
    `blocked-${testId}@example.com`

  const originalNodeEnv = process.env.NODE_ENV
  const originalRender = process.env.RENDER
  const originalFetch = globalThis.fetch

  const testKeys = new Set()

  let db
  let collection
  let originalCollection
  let simulateFailure = false
  let providerCalls = 0

  try {

    console.log(
      '\n=== IMAGIFY PUBLIC USAGE TESTS ===\n'
    )

    await connectDB()

    await userModel.init()

    db = mongoose.connection.db

    originalCollection = db.collection

    collection = originalCollection.call(
      db,
      'public_usage_limits'
    )

    // Isolate test counters from live counters

    db.collection = function (name, ...args) {

      if (name !== 'public_usage_limits') {
        return originalCollection.call(
          this,
          name,
          ...args
        )
      }

      return {

        updateOne: async (
          filter,
          update,
          options
        ) => {

          if (simulateFailure) {
            throw new Error(
              'Simulated usage database failure'
            )
          }

          const key = `test:${testId}:${filter._id}`

          testKeys.add(key)

          return collection.updateOne(
            {
              ...filter,
              _id: key
            },
            update,
            options
          )
        }
      }
    }

    // Block external AI API calls

    globalThis.fetch = async () => {

      providerCalls++

      throw new Error(
        'External calls disabled during testing'
      )
    }


    // TEST 1 — Development bypass

    process.env.NODE_ENV = 'development'
    process.env.RENDER = 'false'

    assert.equal(
      await reservePublicUsage('generation'),
      true
    )

    assert.equal(testKeys.size, 0)

    pass('Development usage remains unrestricted')


    // Enable production mode for tests

    process.env.NODE_ENV = 'production'


    // TEST 2 — Production registration allowed

    const registration = createResponse()

    await registerUser(
      {
        body: {
          name: 'Public Usage Test',
          email,
          password: randomUUID()
        }
      },
      registration
    )

    assert.equal(registration.statusCode, 201)
    assert.equal(registration.body.success, true)

    const userId = registration.body.user.id

    pass('Production registration allowed')


    // TEST 3 — Initial credits

    assert.equal(
      registration.body.user.creditBalance,
      5
    )

    pass('New user receives exactly 5 credits')


    // TEST 4 — Concurrent registration requests

    const registrations = await Promise.all(

      Array.from(
        { length: 15 },
        () => reservePublicUsage('registration')
      )

    )

    assert.equal(
      registrations.filter(Boolean).length,
      9
    )

    pass('Concurrent registration limit enforced')


    // TEST 5 — Additional registration blocked

    const blocked = createResponse()

    await registerUser(
      {
        body: {
          name: 'Blocked Test',
          email: blockedEmail,
          password: randomUUID()
        }
      },
      blocked
    )

    assert.equal(blocked.statusCode, 429)

    const blockedUser =
      await userModel.findOne({
        email: blockedEmail
      })

    assert.equal(blockedUser, null)

    pass('Registration blocked after daily limit')


    // TEST 6 — Concurrent AI generation reservations

    const generations = await Promise.all(

      Array.from(
        { length: 25 },
        () => reservePublicUsage('generation')
      )

    )

    assert.equal(
      generations.filter(Boolean).length,
      20
    )

    pass('Exactly 20 generation attempts allowed')


    // TEST 7 — Persistent database counters

    const counters = await collection.find({

      _id: {
        $in: [...testKeys]
      }

    }).toArray()

    const registrationCounter = counters.find(
      item => item._id.includes(':registration:')
    )

    const generationCounter = counters.find(
      item => item._id.includes(':generation:')
    )

    assert.equal(registrationCounter.count, 10)
    assert.equal(generationCounter.count, 20)

    pass('Usage counters persisted in MongoDB')


    // TEST 8 — Generation blocked and credit refunded

    const generationResponse = createResponse()

    await generateImage(
      {
        userId,
        body: {
          prompt: 'Test image'
        }
      },
      generationResponse
    )

    assert.equal(
      generationResponse.statusCode,
      429
    )

    const userAfterLimit =
      await userModel.findById(userId)

    assert.equal(
      userAfterLimit.creditBalance,
      5
    )

    assert.equal(providerCalls, 0)

    pass('Daily limit blocks AI call and refunds credit')


    // TEST 9 — Usage database failure protection

    simulateFailure = true

    const failureResponse = createResponse()

    await generateImage(
      {
        userId,
        body: {
          prompt: 'Test database failure'
        }
      },
      failureResponse
    )

    simulateFailure = false

    assert.equal(
      failureResponse.statusCode,
      503
    )

    const userAfterFailure =
      await userModel.findById(userId)

    assert.equal(
      userAfterFailure.creditBalance,
      5
    )

    assert.equal(providerCalls, 0)

    pass('Database failure blocks AI and refunds credit')


    // TEST 10 — Final credit verification

    const finalUser =
      await userModel.findById(userId)

    assert.equal(finalUser.creditBalance, 5)

    assert.equal(providerCalls, 0)

    pass('Final credits correct; no external AI calls')


    console.log('\n================================')

    console.log(`TOTAL TESTS PASSED: ${passed}/10`)

    console.log('ALL PUBLIC USAGE TESTS PASSED')

    console.log('================================')


  } finally {

    // Restore original configuration

    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV
    } else {
      process.env.NODE_ENV = originalNodeEnv
    }

    if (originalRender === undefined) {
      delete process.env.RENDER
    } else {
      process.env.RENDER = originalRender
    }

    globalThis.fetch = originalFetch

    if (db && originalCollection) {
      db.collection = originalCollection
    }

    try {

      // Delete only records created by this test

      if (mongoose.connection.readyState === 1) {

        await userModel.deleteMany({
          email: {
            $in: [email, blockedEmail]
          }
        })

        if (collection && testKeys.size > 0) {

          await collection.deleteMany({
            _id: {
              $in: [...testKeys]
            }
          })
        }

        console.log('Test records cleaned up')
      }

    } finally {

      await mongoose.disconnect()
    }
  }
}


runTests().catch(error => {

  console.error('\nTEST FAILED:', error.message)

  console.error(
    'Tests passed before failure:',
    passed
  )

  process.exitCode = 1
})