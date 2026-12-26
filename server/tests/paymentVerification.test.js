import 'dotenv/config'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import readline from 'node:readline/promises'

const BASE_URL = 'http://localhost:4000'

let passed = 0

const pass = (message) => {
    passed++
    console.log(`PASS ${passed}: ${message}`)
}

const request = async (endpoint, body, token) => {

    const headers = {
        'Content-Type': 'application/json'
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60000)
    })

    return {
        status: response.status,
        data: await response.json()
    }
}

const createTestUser = async () => {

    const id = randomBytes(8).toString('hex')

    const credentials = {
        name: 'Payment Test User',
        email: `payment.${id}@example.com`,
        password: `Test${randomBytes(12).toString('hex')}`
    }

    const result = await request(
        '/api/user/register',
        credentials
    )

    assert.equal(result.status, 201)
    assert.equal(result.data.success, true)
    assert.ok(result.data.token)

    return {
        credentials,
        token: result.data.token,
        balance: result.data.user.creditBalance
    }
}

const getBalance = async (user) => {

    const result = await request(
        '/api/user/login',
        {
            email: user.credentials.email,
            password: user.credentials.password
        }
    )

    assert.equal(result.data.success, true)

    return result.data.user.creditBalance
}

const verify = (orderId, token) => {
    return request(
        '/api/payment/verify',
        { orderId },
        token
    )
}

const runTests = async () => {

    assert.equal(
        process.env.SAFEPAY_ENVIRONMENT,
        'sandbox',
        'Only sandbox testing is allowed'
    )

    console.log('\n=== IMAGIFY PAYMENT SECURITY TESTS ===\n')

    const owner = await createTestUser()
    const otherUser = await createTestUser()

    const initialBalance = await getBalance(owner)

    console.log('Initial credit balance:', initialBalance)

    // Test 1: Create payment order

    const order = await request(
        '/api/payment/create-order',
        { planId: 'basic' },
        owner.token
    )

    assert.equal(order.status, 201)
    assert.equal(order.data.success, true)
    assert.ok(order.data.orderId)
    assert.ok(order.data.checkoutUrl)
    assert.equal(order.data.credits, 100)
    assert.equal(order.data.amountMinor, 1000)
    assert.equal(order.data.currency, 'USD')

    const orderId = order.data.orderId

    pass('Payment order created successfully')

    // Test 2: Missing token

    const unauthorized = await verify(orderId)

    assert.equal(unauthorized.status, 401)

    pass('Unauthorized request rejected')

    // Test 3: Invalid order ID

    const invalid = await verify(
        'invalid-order-id',
        owner.token
    )

    assert.equal(invalid.status, 400)

    pass('Invalid order ID rejected')

    // Test 4: Nonexistent order

    const missing = await verify(
        randomBytes(12).toString('hex'),
        owner.token
    )

    assert.equal(missing.status, 404)

    pass('Nonexistent payment rejected')

    // Test 5: Another user's payment

    const forbidden = await verify(
        orderId,
        otherUser.token
    )

    assert.equal(forbidden.status, 404)

    pass('Another user cannot verify payment')

    // Test 6: Unpaid order

    const unpaid = await verify(
        orderId,
        owner.token
    )

    assert.equal(unpaid.status, 409)

    pass('Unpaid payment rejected')

    // Test 7: No credits added before payment

    assert.equal(
        await getBalance(owner),
        initialBalance
    )

    pass('Credits unchanged before payment')

    // Complete sandbox checkout manually

    const checkout = new URL(order.data.checkoutUrl)

    assert.equal(
        checkout.origin,
        'https://sandbox.api.getsafepay.com'
    )

    console.log('\n=== COMPLETE SANDBOX CHECKOUT ===\n')

    console.log('Open this checkout URL privately:\n')
    console.log(checkout.toString())

    const terminal = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    })

    try {
        await terminal.question(
            '\nAfter successful sandbox payment, press ENTER...'
        )
    } finally {
        terminal.close()
    }

    // Test 8: Simultaneous payment verification

    const results = await Promise.all(
        Array.from(
            { length: 5 },
            () => verify(orderId, owner.token)
        )
    )

    for (const result of results) {
        assert.equal(result.status, 200)
        assert.equal(result.data.success, true)
        assert.equal(result.data.status, 'paid')
    }

    const successfulPayments = results.filter(
        result => result.data.alreadyVerified === false
    )

    assert.equal(successfulPayments.length, 1)

    pass('Only one concurrent request processes payment')

    // Test 9: Credits added only once

    const totalCreditsAdded = results.reduce(
        (total, result) =>
            total + result.data.creditsAdded,
        0
    )

    assert.equal(totalCreditsAdded, 100)

    pass('Exactly 100 credits added')

    // Test 10: Duplicate verification

    const duplicate = await verify(
        orderId,
        owner.token
    )

    assert.equal(duplicate.status, 200)
    assert.equal(duplicate.data.alreadyVerified, true)
    assert.equal(duplicate.data.creditsAdded, 0)

    pass('Duplicate payment protection working')

    // Test 11: Final balance

    const finalBalance = await getBalance(owner)

    assert.equal(finalBalance, initialBalance + 100)

    pass('Final credit balance is correct')

    // Test 12: Other user remains unaffected

    assert.equal(
        await getBalance(otherUser),
        otherUser.balance
    )

    pass('Other user credit balance unchanged')

    console.log('\n==============================')
    console.log(`TOTAL TESTS PASSED: ${passed}/12`)
    console.log('Initial balance:', initialBalance)
    console.log('Purchased credits: 100')
    console.log('Final balance:', finalBalance)
    console.log('ALL PAYMENT TESTS PASSED')
    console.log('==============================')
}

runTests().catch(error => {
    console.error('\nTEST FAILED:', error.message)
    console.error('Tests passed before failure:', passed)
    process.exitCode = 1
})