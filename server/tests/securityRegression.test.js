import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'

const PORT = 4001

const BASE_URL =
  `http://127.0.0.1:${PORT}`

const CLIENT_URL =
  'https://imagify-demo.example'

let passed = 0
let server

const sleep = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms))

const pass = (message) => {
  passed++
  console.log(`PASS ${passed}: ${message}`)
}

const request = async (
  endpoint,
  options = {}
) => {

  return fetch(
    `${BASE_URL}${endpoint}`,
    {
      ...options,
      signal: AbortSignal.timeout(5000)
    }
  )
}

const waitForServer = async () => {

  for (let i = 0; i < 60; i++) {

    if (server.exitCode !== null) {
      throw new Error(
        'Temporary backend stopped unexpectedly'
      )
    }

    try {

      const response = await request('/')

      if (response.status === 200) {
        return
      }

    } catch {
      // Wait for backend startup
    }

    await sleep(500)
  }

  throw new Error(
    'Temporary backend startup timed out'
  )
}

const runTests = async () => {

  console.log(
    '\n=== IMAGIFY FINAL SECURITY REGRESSION ===\n'
  )

  // Check that test port is available

  let portInUse = false

  try {
    await request('/')
    portInUse = true
  } catch {
    // Port is unavailable to HTTP
  }

  assert.equal(
    portInUse,
    false,
    'Port 4001 is already in use'
  )

  try {

    // Start isolated production-mode backend

    server = spawn(
      process.execPath,
      ['server.js'],
      {
        env: {
          ...process.env,

          NODE_ENV: 'production',

          RENDER: 'false',

          PORT: String(PORT),

          CLIENT_URL,

          JWT_SECRET:
            randomBytes(64).toString('hex')
        },

        stdio: 'ignore'
      }
    )

    await waitForServer()


    // TEST 1 — Health check

    const health = await request('/')

    assert.equal(health.status, 200)

    const healthData = await health.json()

    assert.equal(healthData.success, true)

    assert.equal(
      healthData.database,
      'Connected'
    )

    pass('Production backend health check')


    // TEST 2 — Helmet headers

    assert.equal(
      health.headers.get(
        'x-content-type-options'
      ),
      'nosniff'
    )

    assert.ok(
      health.headers.get(
        'content-security-policy'
      )
    )

    pass('Helmet security headers enabled')


    // TEST 3 — Server information protection

    assert.equal(
      health.headers.get('x-powered-by'),
      null
    )

    pass('Express information hidden')


    // TEST 4 — Authorized CORS origin

    const allowedCors = await request(
      '/',
      {
        headers: {
          Origin: CLIENT_URL
        }
      }
    )

    assert.equal(
      allowedCors.headers.get(
        'access-control-allow-origin'
      ),
      CLIENT_URL
    )

    pass('Configured frontend origin allowed')


    // TEST 5 — Unauthorized CORS origin

    const blockedCors = await request(
      '/',
      {
        headers: {
          Origin: 'https://untrusted.example'
        }
      }
    )

    assert.notEqual(
      blockedCors.headers.get(
        'access-control-allow-origin'
      ),
      'https://untrusted.example'
    )

    assert.notEqual(
      blockedCors.headers.get(
        'access-control-allow-origin'
      ),
      '*'
    )

    pass('Untrusted browser origin not authorized')


    // TEST 6 — Unauthorized credit access

    const credits = await request(
      '/api/user/credits'
    )

    assert.equal(credits.status, 401)

    pass('Unauthorized credit access rejected')


    // TEST 7 — Unauthorized image generation

    const generation = await request(
      '/api/image/generate',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          prompt: 'Security test'
        })
      }
    )

    assert.equal(generation.status, 401)

    pass('Unauthorized AI generation rejected')


    // TEST 8 — Unauthorized gallery access

    const gallery = await request(
      '/api/image/history'
    )

    assert.equal(gallery.status, 401)

    pass('Unauthorized gallery access rejected')


    // TEST 9 — Invalid JWT rejection

    const invalidToken = await request(
      '/api/user/credits',
      {
        headers: {
          Authorization: 'Bearer invalid-token'
        }
      }
    )

    assert.equal(invalidToken.status, 401)

    pass('Invalid authentication token rejected')


    // TEST 10 — Sandbox payment disabled

    const payment = await request(
      '/api/payment/create-order',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          planId: 'basic'
        })
      }
    )

    assert.equal(payment.status, 403)

    pass('Sandbox payment disabled in production')


    // TEST 11 — Payment verification disabled

    const verification = await request(
      '/api/payment/verify',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          orderId: 'invalid'
        })
      }
    )

    assert.equal(verification.status, 403)

    pass('Sandbox verification disabled in production')


    // TEST 12 — Invalid JSON rejection

    const invalidJson = await request(
      '/api/user/login',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: '{"email":'
      }
    )

    assert.equal(invalidJson.status, 400)

    pass('Malformed JSON rejected')


    // TEST 13 — Large request protection

    const largeBody = await request(
      '/api/user/login',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          email: 'x'.repeat(40000)
        })
      }
    )

    assert.equal(largeBody.status, 413)

    pass('Oversized request body rejected')


    // TEST 14 — Unknown endpoint protection

    const unknown = await request(
      '/api/nonexistent-endpoint'
    )

    assert.equal(unknown.status, 404)

    pass('Unknown endpoint handled correctly')


    // TEST 15 — Authentication rate limiting

    let rateLimitReached = false

    for (let i = 0; i < 35; i++) {

      const response = await request(
        '/api/user/login',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({})
        }
      )

      if (response.status === 429) {

        rateLimitReached = true

        break
      }

      assert.equal(response.status, 400)
    }

    assert.equal(rateLimitReached, true)

    pass('Authentication rate limiting enforced')


    console.log('\n================================')

    console.log(`TOTAL TESTS PASSED: ${passed}/15`)

    console.log('ALL SECURITY REGRESSION TESTS PASSED')

    console.log('================================')

  } finally {

    if (server && server.exitCode === null) {

      server.kill()

      console.log(
        'Temporary test backend stopped'
      )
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