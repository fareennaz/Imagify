import { useContext, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { AppContext } from '../context/AppContext'

function Result() {

  const {
    token,
    credit,
    isAuthenticated,
    setShowLogin,
    generateImage,
    loadCredits
  } = useContext(AppContext)

  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [errorStatus, setErrorStatus] = useState(null)

  const requestInFlight = useRef(false)

  const image =
    result?.token === token
      ? result?.image
      : null

  const handleGenerate = async (e) => {

    e.preventDefault()

    if (requestInFlight.current) return

    setMessage('')
    setErrorStatus(null)

    if (!isAuthenticated) {
      setShowLogin(true)
      return
    }

    if (!prompt.trim()) {
      setMessage('Please enter an image description.')
      return
    }

    requestInFlight.current = true
    setLoading(true)

    try {

      const data = await generateImage(
        prompt.trim()
      )

      if (!data.resultImage) {
        throw new Error('No image received')
      }

      setResult({

        token,

        image: data.resultImage,

        historySaved: data.historySaved,

        historyMessage: data.historyMessage,

        imageId: data.imageId

      })

    } catch (error) {

      setErrorStatus(error.status)

      if (error.status === 402) {

        setMessage(
          'You have insufficient credits. Please buy more credits.'
        )

      } else if (error.status === 401) {

        setMessage(
          'Your session has expired. Please login again.'
        )

      } else if (!error.status) {

        setMessage(
          'Unable to confirm generation. Check your credits before trying again.'
        )

        await loadCredits().catch(() => {})

      } else {

        setMessage(
          error.message || 'Image generation failed.'
        )
      }

    } finally {

      requestInFlight.current = false
      setLoading(false)
    }
  }

  return (

    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="flex min-h-[80vh] flex-col items-center px-2 py-12"
    >

      <h1 className="text-center text-3xl font-bold text-slate-800 sm:text-4xl">
        Create Your AI Image
      </h1>

      <p className="mt-3 max-w-xl text-center text-slate-500">
        Describe what you imagine and turn your ideas
        into stunning AI-generated images.
      </p>

      {isAuthenticated && (

        <div className="mt-5 rounded-full border border-indigo-200 bg-indigo-100 px-5 py-2 text-sm font-medium text-indigo-700">
          Available Credits: {credit}
        </div>

      )}

      <div
        aria-busy={loading}
        className="relative mt-8 flex aspect-square w-full max-w-md items-center justify-center overflow-hidden rounded-2xl border border-indigo-100 bg-white/80 shadow-lg"
      >

        {image ? (

          <motion.img
            key={image}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            src={image}
            alt="AI-generated artwork"
            className="h-full w-full object-contain"
          />

        ) : (

          <div className="px-6 text-center">

            <span
              aria-hidden="true"
              className="text-6xl text-indigo-300"
            >
              {'\u2726'}
            </span>

            <p className="mt-4 text-lg font-medium text-slate-600">
              Your generated image will appear here
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Enter a prompt to get started.
            </p>

          </div>

        )}

        {loading && (

          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 px-4 text-center text-white backdrop-blur-sm"
          >

            <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-white" />

            <p className="mt-5 text-lg font-semibold">
              Generating your image...
            </p>

            <p className="mt-2 text-sm text-slate-200">
              Please wait while FLUX AI creates your artwork.
            </p>

          </div>

        )}

      </div>

      {image && !loading && result.historyMessage && (

        <div
          role="status"
          className={`mt-5 w-full max-w-md rounded-xl border p-4 text-center text-sm ${
            result.historySaved
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-amber-200 bg-amber-50 text-amber-700'
          }`}
        >
          {result.historyMessage}
        </div>

      )}

      <form
        onSubmit={handleGenerate}
        className="mt-8 w-full max-w-2xl"
      >

        <label
          htmlFor="imagePrompt"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Describe your image
        </label>

        <textarea
          id="imagePrompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A magical castle floating above clouds, cinematic lighting..."
          rows={3}
          maxLength={2048}
          disabled={loading}
          required
          className="w-full resize-y rounded-2xl border border-indigo-200 bg-white px-5 py-4 text-slate-700 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
        />

        <div className="mt-2 flex justify-between text-xs text-slate-500">

          <span>1 credit per successful image</span>

          <span>{prompt.length}/2048</span>

        </div>

        {message && (

          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >

            {message}

            {errorStatus === 402 && (

              <Link
                to="/buy"
                className="ml-2 font-semibold underline"
              >
                View Plans
              </Link>

            )}

          </div>

        )}

        <motion.button
          whileHover={loading ? {} : { scale: 1.02 }}
          whileTap={loading ? {} : { scale: 0.97 }}
          type="submit"
          disabled={loading || !prompt.trim()}
          className="mt-5 w-full rounded-full bg-indigo-600 px-8 py-3 font-semibold text-white shadow-md transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {loading
            ? 'Generating...'
            : image
              ? 'Generate Another Image'
              : 'Generate Image'}

        </motion.button>

      </form>

      {image && !loading && (

        <div className="mt-5 flex flex-wrap justify-center gap-3">

          <motion.a
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            href={image}
            download={`imagify-${Date.now()}.jpg`}
            className="rounded-full bg-slate-800 px-8 py-3 text-center font-medium text-white shadow-md hover:bg-slate-950"
          >
            Download Image
          </motion.a>

          <Link
            to="/gallery"
            className="rounded-full border border-indigo-200 bg-white px-8 py-3 text-center font-medium text-indigo-700 shadow-sm hover:bg-indigo-50"
          >
            View My Gallery
          </Link>

        </div>

      )}

    </motion.section>

  )
}

export default Result