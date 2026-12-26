const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  'http://localhost:4000'
).replace(/\/+$/, '')

const request = async (
  endpoint,
  {
    method = 'GET',
    body,
    token,
    signal
  } = {}
) => {

  const headers = {}

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(
    `${BACKEND_URL}${endpoint}`,
    {
      method,
      headers,
      body: body !== undefined
        ? JSON.stringify(body)
        : undefined,
      signal
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {

    const error = new Error(
      data?.message || 'Something went wrong'
    )

    error.status = response.status
    error.data = data

    throw error
  }

  return data
}

export const api = {

  register: (details) =>
    request('/api/user/register', {
      method: 'POST',
      body: details
    }),

  login: (details) =>
    request('/api/user/login', {
      method: 'POST',
      body: details
    }),

  getCredits: (token) =>
    request('/api/user/credits', {
      token
    }),

  generateImage: (prompt, token) =>
    request('/api/image/generate', {
      method: 'POST',
      body: { prompt },
      token
    }),

  createPaymentOrder: (planId, token) =>
    request('/api/payment/create-order', {
      method: 'POST',
      body: { planId },
      token
    }),

  verifyPayment: (orderId, token) =>
    request('/api/payment/verify', {
      method: 'POST',
      body: { orderId },
      token
    }),

  getImageHistory: (token, signal) =>
    request('/api/image/history', {
      token,
      signal
    }),

  getSavedImage: async (imageId, token, signal) => {

    const response = await fetch(
      `${BACKEND_URL}/api/image/history/${encodeURIComponent(imageId)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        signal
      }
    )

    if (!response.ok) {

      const data = await response.json().catch(() => null)

      const error = new Error(
        data?.message || 'Unable to load image'
      )

      error.status = response.status

      throw error
    }

    const contentType = response.headers.get('content-type')

    if (!contentType?.startsWith('image/')) {
      throw new Error('Invalid image response')
    }

    return response.blob()
  },

  deleteSavedImage: (imageId, token, signal) =>
    request(
      `/api/image/history/${encodeURIComponent(imageId)}`,
      {
        method: 'DELETE',
        token,
        signal
      }
    )
}