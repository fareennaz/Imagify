import { useContext, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { AppContext } from '../context/AppContext'

function Login() {

  const {
    showLogin,
    setShowLogin,
    loginUser,
    registerUser
  } = useContext(AppContext)

  const dialogRef = useRef(null)

  const [mode, setMode] = useState('Login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const isLogin = mode === 'Login'

  useEffect(() => {

    const dialog = dialogRef.current

    if (!dialog) return

    if (showLogin && !dialog.open) {
      dialog.showModal()
    }

    if (!showLogin && dialog.open) {
      dialog.close()
    }

  }, [showLogin])

  const closeModal = () => {

    if (loading) return

    setShowLogin(false)
    setMessage('')
    setPassword('')
  }

  const switchMode = () => {

    setMode(isLogin ? 'Sign Up' : 'Login')
    setMessage('')
    setPassword('')
  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    if (loading) return

    setMessage('')
    setLoading(true)

    try {

      if (isLogin) {

        await loginUser({
          email,
          password
        })

      } else {

        await registerUser({
          name,
          email,
          password
        })
      }

      setName('')
      setEmail('')
      setPassword('')
      setMessage('')
      setShowLogin(false)

    } catch (error) {

      setMessage(
        error.message === 'Failed to fetch'
          ? 'Unable to connect to the server. Please try again.'
          : error.message || 'Something went wrong'
      )

    } finally {

      setLoading(false)
    }
  }

  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="login-title"
      onCancel={(e) => {
        e.preventDefault()
        closeModal()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeModal()
        }
      }}
      className="fixed inset-0 m-auto w-[92vw] max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      {showLogin && (

        <motion.form
          initial={{ opacity: 0, y: 25, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
          onSubmit={handleSubmit}
          className="relative p-8 sm:p-10"
        >

          {/* Close button */}

          <button
            type="button"
            onClick={closeModal}
            disabled={loading}
            aria-label="Close login modal"
            className="absolute right-5 top-4 text-2xl text-slate-500 hover:text-black disabled:opacity-50"
          >
            ×
          </button>

          {/* Heading */}

          <h1
            id="login-title"
            className="text-center text-3xl font-bold text-slate-800"
          >
            {mode}
          </h1>

          <p className="mt-2 mb-7 text-center text-sm text-slate-500">
            {isLogin
              ? 'Welcome back! Login to continue.'
              : 'Create your account and start generating AI images.'}
          </p>

          {/* Name input */}

          {!isLogin && (

            <div className="mb-4">

              <label
                htmlFor="fullName"
                className="mb-1 block text-sm font-medium"
              >
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                placeholder="Enter your name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

            </div>
          )}

          {/* Email input */}

          <div className="mb-4">

            <label
              htmlFor="loginEmail"
              className="mb-1 block text-sm font-medium"
            >
              Email Address
            </label>

            <input
              id="loginEmail"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

          </div>

          {/* Password input */}

          <div className="mb-5">

            <label
              htmlFor="loginPassword"
              className="mb-1 block text-sm font-medium"
            >
              Password
            </label>

            <input
              id="loginPassword"
              type="password"
              placeholder="Enter your password"
              autoComplete={
                isLogin
                  ? 'current-password'
                  : 'new-password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              minLength={isLogin ? undefined : 8}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            {!isLogin && (
              <p className="mt-1 text-xs text-slate-500">
                Minimum 8 characters
              </p>
            )}

          </div>

          {/* Error message */}

          {message && (

            <div
              role="alert"
              className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {message}
            </div>
          )}

          {/* Submit button */}

          <motion.button
            whileHover={loading ? {} : { scale: 1.02 }}
            whileTap={loading ? {} : { scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-indigo-600 py-3 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Login'
                : 'Create Account'}
          </motion.button>

          {/* Switch between login and signup */}

          <p className="mt-6 text-center text-sm text-slate-600">

            {isLogin
              ? "Don't have an account?"
              : 'Already have an account?'}

            <button
              type="button"
              onClick={switchMode}
              disabled={loading}
              className="ml-1 font-semibold text-indigo-600 hover:underline"
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </button>

          </p>

        </motion.form>
      )}

    </dialog>
  )
}

export default Login