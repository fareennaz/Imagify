import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'

const BASE_URL = 'http://localhost:4000'

let passed = 0

const pass = (message) => {
    passed++
    console.log(`PASS ${passed}: ${message}`)
}

const request = async (
    endpoint,
    {
        method = 'GET',
        body,
        token
    } = {}
) => {

    const headers = {}

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    return fetch(`${BASE_URL}${endpoint}`, {
        method,
        headers,
        body: body !== undefined
            ? JSON.stringify(body)
            : undefined,
        signal: AbortSignal.timeout(120000)
    })
}

const createTestUser = async () => {

    const uniqueId = randomBytes(8).toString('hex')

    const response = await request(
        '/api/user/register',
        {
            method: 'POST',

            body: {
                name: 'Gallery Test User',
                email: `gallery.${uniqueId}@example.com`,
                password: `Test${randomBytes(12).toString('hex')}`
            }
        }
    )

    const data = await response.json()

    assert.equal(response.status, 201)
    assert.equal(data.success, true)
    assert.ok(data.token)

    return data.token
}

const runTests = async () => {

    console.log('\n=== IMAGIFY GALLERY TESTS ===\n')

    const ownerToken = await createTestUser()

    const otherToken = await createTestUser()

    // Test 1: Unauthorized gallery retrieval

    const unauthorized = await request(
        '/api/image/history'
    )

    assert.equal(unauthorized.status, 401)

    pass('Unauthorized gallery access rejected')

    // Test 2: Empty gallery for new user

    const emptyGallery = await request(
        '/api/image/history',
        { token: ownerToken }
    )

    const emptyData = await emptyGallery.json()

    assert.equal(emptyGallery.status, 200)
    assert.equal(emptyData.total, 0)

    pass('New user gallery is empty')

    // Test 3: Generate and automatically save image

    const prompt =
        'A futuristic city with glowing blue lights at sunset'

    console.log('\nGenerating one real AI test image...\n')

    const generation = await request(
        '/api/image/generate',
        {
            method: 'POST',
            body: { prompt },
            token: ownerToken
        }
    )

    const generated = await generation.json()

    assert.equal(generation.status, 200)
    assert.equal(generated.success, true)
    assert.equal(generated.historySaved, true)
    assert.equal(generated.creditBalance, 4)
    assert.ok(generated.imageId)

    const imageId = generated.imageId

    pass('Generated image automatically saved')

    // Test 4: Retrieve gallery metadata

    const history = await request(
        '/api/image/history',
        { token: ownerToken }
    )

    const historyData = await history.json()

    assert.equal(history.status, 200)
    assert.equal(historyData.total, 1)
    assert.equal(historyData.images[0].id, imageId)
    assert.equal(historyData.images[0].prompt, prompt)

    assert.equal(
        Object.hasOwn(
            historyData.images[0],
            'imageData'
        ),
        false
    )

    pass('Gallery metadata retrieved successfully')

    // Test 5: Retrieve original binary image

    const savedImage = await request(
        `/api/image/history/${imageId}`,
        { token: ownerToken }
    )

    assert.equal(savedImage.status, 200)

    assert.ok(
        savedImage.headers
            .get('content-type')
            ?.startsWith('image/')
    )

    const savedBuffer = Buffer.from(
        await savedImage.arrayBuffer()
    )

    const originalBuffer = Buffer.from(
        generated.resultImage.split(',')[1],
        'base64'
    )

    assert.equal(
        savedBuffer.equals(originalBuffer),
        true
    )

    pass('Saved image matches original image')

    // Test 6: Invalid image ID

    const invalid = await request(
        '/api/image/history/invalid-id',
        { token: ownerToken }
    )

    assert.equal(invalid.status, 400)

    pass('Invalid image ID rejected')

    // Test 7: Unauthorized retrieval and deletion

    const unauthorizedImage = await request(
        `/api/image/history/${imageId}`
    )

    const unauthorizedDelete = await request(
        `/api/image/history/${imageId}`,
        { method: 'DELETE' }
    )

    assert.equal(unauthorizedImage.status, 401)
    assert.equal(unauthorizedDelete.status, 401)

    pass('Unauthorized retrieval and deletion rejected')

    // Test 8: Other user's gallery isolation

    const otherHistory = await request(
        '/api/image/history',
        { token: otherToken }
    )

    const otherData = await otherHistory.json()

    assert.equal(otherHistory.status, 200)
    assert.equal(otherData.total, 0)

    pass('Other user gallery remains isolated')

    // Test 9: Prevent cross-account access

    const forbiddenRead = await request(
        `/api/image/history/${imageId}`,
        { token: otherToken }
    )

    const forbiddenDelete = await request(
        `/api/image/history/${imageId}`,
        {
            method: 'DELETE',
            token: otherToken
        }
    )

    assert.equal(forbiddenRead.status, 404)
    assert.equal(forbiddenDelete.status, 404)

    pass('Other user cannot retrieve or delete image')

    // Test 10: Owner deletes image

    const deleted = await request(
        `/api/image/history/${imageId}`,
        {
            method: 'DELETE',
            token: ownerToken
        }
    )

    assert.equal(deleted.status, 200)

    pass('Image owner can delete saved image')

    // Test 11: Deleted image no longer accessible

    const deletedImage = await request(
        `/api/image/history/${imageId}`,
        { token: ownerToken }
    )

    const finalGallery = await request(
        '/api/image/history',
        { token: ownerToken }
    )

    const finalHistory = await finalGallery.json()

    assert.equal(deletedImage.status, 404)
    assert.equal(finalGallery.status, 200)
    assert.equal(finalHistory.total, 0)

    pass('Deleted image removed from gallery')

    // Test 12: Deletion does not refund credits

    const credits = await request(
        '/api/user/credits',
        { token: ownerToken }
    )

    const creditData = await credits.json()

    assert.equal(credits.status, 200)
    assert.equal(creditData.creditBalance, 4)

    pass('Credit balance unchanged after deletion')

    console.log('\n==============================')
    console.log(`TOTAL TESTS PASSED: ${passed}/12`)
    console.log('ALL GALLERY TESTS PASSED')
    console.log('==============================')
}

runTests().catch(error => {

    console.error('\nTEST FAILED:', error.message)

    console.error(
        'Tests passed before failure:',
        passed
    )

    process.exitCode = 1
})