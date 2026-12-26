import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react'

import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { AppContext } from '../context/AppContext'
import { api } from '../services/api'

const PAGE_SIZE = 6

const extensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
}

// Individual gallery card

function GalleryCard({
  item,
  token,
  onRemove,
  onExpired
}) {

  const [preview, setPreview] = useState(null)
  const [imageError, setImageError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [retry, setRetry] = useState(0)

  const deleteController = useRef(null)

  useEffect(() => {

    const controller = new AbortController()

    let objectUrl

    const loadImage = async () => {

      try {

        const blob = await api.getSavedImage(
          item.id,
          token,
          controller.signal
        )

        if (controller.signal.aborted) return

        objectUrl = URL.createObjectURL(blob)

        setPreview(objectUrl)

      } catch (error) {

        if (controller.signal.aborted) return

        if (error.status === 401) {
          onExpired()
          return
        }

        setImageError(
          error.message || 'Unable to load image'
        )
      }
    }

    loadImage()

    return () => {

      controller.abort()

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }

  }, [item.id, token, retry, onExpired])

  useEffect(() => {

    return () => {
      deleteController.current?.abort()
    }

  }, [])

  const handleDelete = async () => {

    if (deleteController.current) return

    const confirmed = window.confirm(
      'Delete this image permanently? This will not refund any credits.'
    )

    if (!confirmed) return

    const controller = new AbortController()

    deleteController.current = controller

    setDeleting(true)
    setDeleteError('')

    try {

      await api.deleteSavedImage(
        item.id,
        token,
        controller.signal
      )

      if (!controller.signal.aborted) {
        onRemove(item.id)
      }

    } catch (error) {

      if (controller.signal.aborted) return

      if (error.status === 401) {
        onExpired()
        return
      }

      setDeleteError(
        error.message || 'Unable to delete image'
      )

    } finally {

      deleteController.current = null

      if (!controller.signal.aborted) {
        setDeleting(false)
      }
    }
  }

  return (

    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-lg transition-shadow hover:shadow-xl"
    >

      <div className="flex aspect-square items-center justify-center overflow-hidden bg-indigo-50">

        {preview ? (

          <img
            src={preview}
            alt={item.prompt}
            className="h-full w-full object-cover"
          />

        ) : imageError ? (

          <div className="p-5 text-center">

            <p className="text-sm text-red-600">
              {imageError}
            </p>

            <button
              onClick={() => {
                setImageError('')
                setRetry(previous => previous + 1)
              }}
              className="mt-3 text-sm font-semibold text-indigo-700 underline"
            >
              Retry
            </button>

          </div>

        ) : (

          <div className="text-center">

            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

            <p className="mt-3 text-sm text-slate-500">
              Loading image...
            </p>

          </div>

        )}

      </div>

      <div className="p-5">

        <p
          title={item.prompt}
          className="line-clamp-3 min-h-16 break-words text-sm font-medium text-slate-700"
        >
          {item.prompt}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

          <span className="text-xs text-slate-500">

            {new Date(item.createdAt).toLocaleDateString(
              'en-GB',
              {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              }
            )}

          </span>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            {item.model || 'FLUX.1 Schnell'}
          </span>

        </div>

        {deleteError && (

          <p
            role="alert"
            className="mt-3 text-sm text-red-600"
          >
            {deleteError}
          </p>

        )}

        <div className="mt-5 flex gap-3">

          {preview ? (

            <a
              href={preview}
              download={`imagify-${item.id}.${extensions[item.contentType] || 'jpg'}`}
              className="flex-1 rounded-full bg-indigo-600 px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Download
            </a>

          ) : (

            <button
              disabled
              className="flex-1 rounded-full bg-indigo-600 px-4 py-2.5 text-sm text-white opacity-40"
            >
              Download
            </button>

          )}

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex-1 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>

        </div>

      </div>

    </motion.article>
  )
}

// Authenticated gallery content

function GalleryContent({ token, onExpired }) {

  const [images, setImages] = useState([])
  const [limit, setLimit] = useState(20)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)

  useEffect(() => {

    const controller = new AbortController()

    const loadHistory = async () => {

      setLoading(true)
      setError('')

      try {

        const data = await api.getImageHistory(
          token,
          controller.signal
        )

        if (controller.signal.aborted) return

        setImages(data.images || [])
        setLimit(data.limit || 20)

      } catch (error) {

        if (controller.signal.aborted) return

        if (error.status === 401) {
          onExpired()
          return
        }

        setError(
          error.message || 'Unable to load gallery'
        )

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadHistory()

    return () => {
      controller.abort()
    }

  }, [token, reload, onExpired])

  const handleRemove = (imageId) => {

    setImages(previous =>
      previous.filter(image => image.id !== imageId)
    )

    setNotice('Image deleted successfully.')

  }

  const totalPages = Math.max(
    1,
    Math.ceil(images.length / PAGE_SIZE)
  )

  const currentPage = Math.min(page, totalPages)

  const visibleImages = images.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  return (

    <>

      <div className="mt-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="font-semibold text-slate-800">
              Gallery Storage
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {images.length} of {limit} saved images
            </p>

          </div>

          <Link
            to="/result"
            className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Create Image
          </Link>

        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-indigo-100">

          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${Math.min(
                100,
                images.length / limit * 100
              )}%`
            }}
            className="h-full rounded-full bg-indigo-600"
          />

        </div>

        {images.length >= limit && (

          <p className="mt-3 text-sm text-amber-700">
            Your gallery is full. Delete an older image
            to save new generations.
          </p>

        )}

      </div>

      {notice && (

        <div
          role="status"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >

          <span>{notice}</span>

          <button
            onClick={() => setNotice('')}
            className="font-medium underline"
          >
            Dismiss
          </button>

        </div>

      )}

      {loading ? (

        <div
          role="status"
          className="py-20 text-center"
        >

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 text-slate-500">
            Loading your gallery...
          </p>

        </div>

      ) : error ? (

        <div
          role="alert"
          className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
        >

          <p className="text-red-700">
            {error}
          </p>

          <button
            onClick={() => setReload(previous => previous + 1)}
            className="mt-4 rounded-full bg-indigo-600 px-6 py-2.5 text-sm text-white"
          >
            Try Again
          </button>

        </div>

      ) : images.length === 0 ? (

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10 rounded-3xl border border-indigo-100 bg-white p-12 text-center shadow-sm"
        >

          <span
            aria-hidden="true"
            className="text-6xl text-indigo-300"
          >
            {'\u2726'}
          </span>

          <h2 className="mt-5 text-xl font-bold text-slate-800">
            Your gallery is empty
          </h2>

          <p className="mt-3 text-slate-500">
            Generate your first AI image and it
            will automatically appear here.
          </p>

          <Link
            to="/result"
            className="mt-6 inline-block rounded-full bg-indigo-600 px-7 py-3 text-sm font-medium text-white"
          >
            Generate Image
          </Link>

        </motion.div>

      ) : (

        <>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {visibleImages.map(item => (

              <GalleryCard
                key={item.id}
                item={item}
                token={token}
                onRemove={handleRemove}
                onExpired={onExpired}
              />

            ))}

          </div>

          {totalPages > 1 && (

            <div className="mt-10 flex items-center justify-center gap-5">

              <button
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded-full border border-indigo-200 bg-white px-5 py-2 text-sm text-indigo-700 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-slate-600">
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded-full border border-indigo-200 bg-white px-5 py-2 text-sm text-indigo-700 disabled:opacity-40"
              >
                Next
              </button>

            </div>

          )}

        </>

      )}

    </>

  )
}

function MyGallery() {

  const {
    token,
    isAuthenticated,
    setShowLogin,
    logout
  } = useContext(AppContext)

  const handleExpired = useCallback(() => {

    logout()
    setShowLogin(true)

  }, [logout, setShowLogin])

  return (

    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mx-auto min-h-[80vh] max-w-6xl py-12"
    >

      <h1 className="text-center text-4xl font-bold text-slate-900 sm:text-5xl">
        My Gallery
      </h1>

      <p className="mt-4 text-center text-slate-500">
        Revisit, download and manage your AI-generated artwork.
      </p>

      {isAuthenticated && token ? (

        <GalleryContent
          key={token}
          token={token}
          onExpired={handleExpired}
        />

      ) : (

        <div className="mt-12 rounded-3xl border border-indigo-100 bg-white p-10 text-center shadow-sm">

          <h2 className="text-xl font-semibold text-slate-800">
            Sign in to access your gallery
          </h2>

          <p className="mt-3 text-slate-500">
            Your generated images are private to your account.
          </p>

          <button
            onClick={() => setShowLogin(true)}
            className="mt-6 rounded-full bg-indigo-600 px-8 py-3 font-medium text-white hover:bg-indigo-700"
          >
            Sign In
          </button>

        </div>

      )}

    </motion.section>

  )
}

export default MyGallery