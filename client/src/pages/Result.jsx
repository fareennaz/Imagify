import { useState } from 'react'
import { motion } from 'motion/react'

const sampleImages = Object.values(
  import.meta.glob('../assets/sample_img_*.png', {
    eager: true,
    query: '?url',
    import: 'default'
  })
)

function Result() {

  const [input, setInput] = useState('')
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    setError('')

    if (!input.trim()) {
      setError('Please enter an image description.')
      return
    }

    setLoading(true)

    try {
      // Temporary preview for frontend testing.
      await new Promise(resolve => setTimeout(resolve, 1500))

      if (!sampleImages.length) {
        throw new Error('Sample image is not available.')
      }

      setImage(sampleImages[0])

    } catch (err) {
      setError(err.message)

    } finally {
      setLoading(false)
    }
  }

  const generateAnother = () => {
    setImage(null)
    setInput('')
    setError('')
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-[80vh] flex flex-col items-center py-12"
    >

      <h1 className="text-4xl font-bold text-slate-900 text-center">
        Generate AI Images
      </h1>

      <p className="text-slate-600 mt-3 text-center">
        Describe your imagination and bring it to life.
      </p>

      <div className="relative mt-8 w-full max-w-md">

        {(image || sampleImages[0]) ? (
          <img
            src={image || sampleImages[0]}
            alt="Sample artwork preview"
            className="w-full aspect-square object-cover rounded-2xl shadow-xl"
          />
        ) : (
          <div className="aspect-square bg-indigo-100 rounded-2xl flex items-center justify-center">
            Image Preview
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">

            <div className="flex flex-col items-center text-white">

              <div className="w-12 h-12 border-4 border-white/40 border-t-white rounded-full animate-spin">
              </div>

              <p className="mt-4" role="status">
                Preparing preview...
              </p>

            </div>

          </div>
        )}

      </div>

      <p className="text-sm text-slate-500 mt-4 text-center">
        Frontend demo — live AI generation will be connected later.
      </p>

      {!image ? (

        <form
          onSubmit={onSubmitHandler}
          className="flex flex-col sm:flex-row gap-3 w-full max-w-2xl mt-8"
        >

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe the image you want to create..."
            aria-label="Image description"
            className="flex-1 bg-white border border-indigo-200 rounded-full px-6 py-4 outline-none focus:ring-2 focus:ring-indigo-500"
            required
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-700 text-white px-8 py-4 rounded-full hover:bg-indigo-800 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Generate'}
          </button>

        </form>

      ) : (

        <div className="flex flex-wrap justify-center gap-4 mt-8">

          <button
            onClick={generateAnother}
            className="border border-indigo-700 text-indigo-700 px-6 py-3 rounded-full hover:bg-indigo-100 transition cursor-pointer"
          >
            Generate Another
          </button>

          <a
            href={image}
            download="imagify-demo-preview.png"
            className="bg-indigo-700 text-white px-6 py-3 rounded-full hover:bg-indigo-800 transition"
          >
            Download Image
          </a>

        </div>

      )}

      {error && (
        <p role="alert" className="text-red-600 mt-4">
          {error}
        </p>
      )}

    </motion.section>
  )
}

export default Result