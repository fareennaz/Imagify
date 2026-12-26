export const generateAIImage = async (prompt) => {

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CLOUDFLARE_API_TOKEN

  if (!accountId || !apiToken) {
    throw new Error('Cloudflare credentials are missing')
  }

  if (
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    prompt.trim().length > 2048
  ) {
    throw new Error('Invalid image prompt')
  }

  const model = '@cf/black-forest-labs/flux-1-schnell'

  const url =
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`

  const response = await fetch(url, {
    method: 'POST',

    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({
      prompt: prompt.trim(),
      steps: 4
    }),

    signal: AbortSignal.timeout(90000)
  })

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new Error(
      `AI image generation failed (HTTP ${response.status})`
    )
  }

  const image = data.result?.image

  if (typeof image !== 'string' || !image.length) {
    throw new Error('No image received from AI model')
  }

  return `data:image/jpeg;base64,${image}`
}