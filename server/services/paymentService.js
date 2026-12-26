const BASE_URL = 'https://sandbox.api.getsafepay.com'

const safepayRequest = async (endpoint, payload) => {

  const response = await fetch(
    `${BASE_URL}${endpoint}`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'X-SFPY-MERCHANT-SECRET':
          process.env.SAFEPAY_SECRET_KEY
      },

      body: payload === undefined
        ? undefined
        : JSON.stringify(payload),

      signal: AbortSignal.timeout(30000)
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok || !data) {

    console.error(
      'Safepay request failed:',
      endpoint,
      'HTTP',
      response.status
    )

    throw new Error(
      `Safepay API failed (HTTP ${response.status})`
    )
  }

  return data
}

export const createPaymentSession = async (transaction) => {

  if (process.env.SAFEPAY_ENVIRONMENT !== 'sandbox') {
    throw new Error('Only sandbox payments are enabled')
  }

  if (
    !process.env.SAFEPAY_PUBLIC_KEY ||
    !process.env.SAFEPAY_SECRET_KEY
  ) {
    throw new Error('Safepay credentials are missing')
  }

  const orderId = transaction._id.toString()

  // Generate temporary authentication token

  const passport = await safepayRequest(
    '/client/passport/v1/token'
  )

  const authToken = passport.data

  if (typeof authToken !== 'string' || !authToken) {
    throw new Error('Authentication token not received')
  }

  console.log('Safepay authentication successful')

  // Create payment tracker

  const payment = await safepayRequest(
    '/order/payments/v3/',
    {
      merchant_api_key: process.env.SAFEPAY_PUBLIC_KEY,

      intent: 'CYBERSOURCE',

      mode: 'payment',

      entry_mode: 'raw',

      currency: transaction.currency,

      amount: transaction.amountMinor,

      metadata: {
        source: 'hosted',
        order_id: orderId
      },

      include_fees: false
    }
  )

  const trackerToken = payment.data?.tracker?.token

  if (!trackerToken) {
    throw new Error('Payment tracker not received')
  }

  console.log('Safepay payment tracker created')

  // Configure redirect URLs

  const clientUrl =
    process.env.CLIENT_URL || 'http://localhost:5173'

  const redirectUrl = new URL('/buy', clientUrl)

  redirectUrl.searchParams.set('payment', 'return')
  redirectUrl.searchParams.set('orderId', orderId)

  const cancelUrl = new URL('/buy', clientUrl)

  cancelUrl.searchParams.set('payment', 'cancel')
  cancelUrl.searchParams.set('orderId', orderId)

  // Generate Safepay hosted checkout URL

  const checkoutUrl = new URL(
    `${BASE_URL}/embedded/`
  )

  checkoutUrl.searchParams.set('tbt', authToken)

  checkoutUrl.searchParams.set('tracker', trackerToken)

  checkoutUrl.searchParams.set('order_id', orderId)

  checkoutUrl.searchParams.set('environment', 'sandbox')

  checkoutUrl.searchParams.set('source', 'hosted')

  checkoutUrl.searchParams.set(
    'redirect_url',
    redirectUrl.toString()
  )

  checkoutUrl.searchParams.set(
    'cancel_url',
    cancelUrl.toString()
  )

  console.log('Safepay checkout URL created')

  return {
    trackerToken,
    checkoutUrl: checkoutUrl.toString()
  }
}