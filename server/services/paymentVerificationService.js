const BASE_URL = 'https://sandbox.api.getsafepay.com'

export const verifySafepayPayment = async (transaction) => {

    if (process.env.SAFEPAY_ENVIRONMENT !== 'sandbox') {
        throw new Error('Only sandbox payments are enabled')
    }

    const secretKey = process.env.SAFEPAY_SECRET_KEY
    const publicKey = process.env.SAFEPAY_PUBLIC_KEY

    if (!secretKey || !publicKey) {
        throw new Error('Safepay credentials are missing')
    }

    if (!transaction.trackerToken) {
        throw new Error('Payment tracker is missing')
    }

    const trackerToken = encodeURIComponent(
        transaction.trackerToken
    )

    const response = await fetch(
        `${BASE_URL}/reporter/api/v1/payments/${trackerToken}`,
        {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'X-SFPY-MERCHANT-SECRET': secretKey
            },
            redirect: 'error',
            signal: AbortSignal.timeout(30000)
        }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok || !data?.data || data.ok === false) {
        throw new Error('Unable to verify Safepay payment')
    }

    // Support both documented response structures

    const tracker = data.data.tracker || data.data

    const merchantKey =
        typeof tracker.client === 'string'
            ? tracker.client
            : tracker.client?.api_key

    // Verify payment identity

    if (
        tracker.token !== transaction.trackerToken ||
        merchantKey !== publicKey ||
        tracker.environment !== 'sandbox' ||
        tracker.mode !== 'payment'
    ) {
        console.error('Safepay payment identity mismatch')
        throw new Error('Payment identity mismatch')
    }

    console.log('Safepay payment state:', tracker.state)

    // Reject incomplete payments

    if (tracker.state !== 'TRACKER_ENDED') {
        return {
            verified: false,
            state: tracker.state
        }
    }

    // Verify amount and currency

    const quoteAmount = tracker.purchase_totals?.quote_amount

    if (
        !quoteAmount ||
        !Number.isSafeInteger(quoteAmount.amount) ||
        quoteAmount.amount !== transaction.amountMinor ||
        quoteAmount.currency !== transaction.currency
    ) {
        console.error('Safepay amount or currency mismatch')
        throw new Error('Payment amount or currency mismatch')
    }

    console.log('Safepay payment verified successfully')

    return {
        verified: true,
        state: tracker.state
    }
}