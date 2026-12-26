import { useContext, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { AppContext } from '../context/AppContext'

function Login() {

  const { setShowLogin } = useContext(AppContext)

  const [state, setState] = useState('Login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const onSubmitHandler = (e) => {
    e.preventDefault()

    setMessage(
      'Authentication will be connected during backend development.'
    )
  }

  const switchForm = () => {
    setState(state === 'Login' ? 'Sign Up' : 'Login')
    setMessage('')
    setPassword('')
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        setShowLogin(false)
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setShowLogin(false)
        }
      }}
      aria-labelledby="login-title"
      className="m-auto w-[90%] max-w-md rounded-3xl p-0 shadow-2xl bg-transparent backdrop:bg-slate-900/60"
    >

      <motion.form
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        onSubmit={onSubmitHandler}
        className="relative bg-white p-8 rounded-3xl"
      >

        <button
          type="button"
          onClick={() => setShowLogin(false)}
          aria-label="Close login form"
          className="absolute top-4 right-5 text-2xl text-slate-500 hover:text-red-500 cursor-pointer"
        >
          ×
        </button>

        <motion.h2
          key={state}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          id="login-title"
          className="text-3xl font-bold text-center text-indigo-700"
        >
          {state}
        </motion.h2>

        <p className="text-center text-slate-500 mt-3">

          {state === 'Login'
            ? 'Welcome back! Sign in to continue.'
            : 'Create an account to get started.'}

        </p>

        <div className="flex flex-col gap-4 mt-8">

          {state === 'Sign Up' && (

            <motion.input
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              type="text"
              placeholder="Full Name"
              aria-label="Full name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-indigo-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />

          )}

          <input
            type="email"
            placeholder="Email Address"
            aria-label="Email address"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-indigo-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />

          <input
            type="password"
            placeholder="Password"
            aria-label="Password"
            autoComplete={
              state === 'Login'
                ? 'current-password'
                : 'new-password'
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-indigo-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            minLength={8}
            required
          />

        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          className="w-full mt-6 bg-indigo-700 text-white rounded-full py-3 hover:bg-indigo-800 cursor-pointer"
        >
          {state === 'Login' ? 'Login' : 'Create Account'}
        </motion.button>

        <p className="text-center text-sm text-slate-600 mt-5">

          {state === 'Login'
            ? "Don't have an account? "
            : 'Already have an account? '}

          <button
            type="button"
            onClick={switchForm}
            className="text-indigo-700 font-semibold cursor-pointer hover:underline"
          >
            {state === 'Login' ? 'Sign Up' : 'Login'}
          </button>

        </p>

        {message && (
          <p
            role="status"
            className="text-sm text-center text-indigo-600 mt-4"
          >
            {message}
          </p>
        )}

      </motion.form>

    </dialog>
  )
}

export default Login