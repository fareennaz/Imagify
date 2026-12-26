import {
  useContext,
  useEffect,
  useRef,
  useState
} from 'react'

import { motion } from 'motion/react'

import { AppContext } from '../context/AppContext'

const plans = [
  {
    id: 'basic',
    name: 'Basic',
    price: 10,
    credits: 100,
    description: 'Ideal for personal projects'
  },
  {
    id: 'advanced',
    name: 'Advanced',
    price: 50,
    credits: 500,
    description: 'Ideal for regular creative use'
  },
  {
    id: 'business',
    name: 'Business',
    price: 250,
    credits: 5000,
    description: 'Ideal for larger creative projects'
  }
]

// Read payment return information

const getPaymentReturn = () => {

  const params = new URLSearchParams(
    window.location.search
  )

  const type = params.get('payment')
  const orderId = params.get('orderId')

  if (type !== 'return' && type !== 'cancel') {
    return null
  }

  return {
    type,
    orderId,
    valid: /^[a-fA-F0-9]{24}$/.test(orderId || '')
  }
}

// Remove processed payment parameters

const clearPaymentParams = () => {

  const url = new URL(window.location.href)

  url.searchParams.delete('payment')
  url.searchParams.delete('orderId')
  url.searchParams.delete('tracker')

  window.history.replaceState(
    window.history.state,
    '',
    url.pathname + url.search + url.hash
  )
}

function BuyCredit() {

  const {
    user,
    token,
    credit,
    setShowLogin,
    createPaymentOrder,
    verifyPayment
  } = useContext(AppContext)

  const [returnInfo, setReturnInfo] = useState(
    getPaymentReturn
  )

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('info')
  const [loadingPlan, setLoadingPlan] = useState(null)
  const [verifying, setVerifying] = useState(false)
  const [retry, setRetry] = useState(0)

  const purchaseLock = useRef(false)

  // Handle return from Safepay checkout

  useEffect(() => {

    if (!returnInfo) return

    if (!returnInfo.valid) {

      setMessage('Invalid payment return information.')
      setMessageType('error')

      return
    }

    if (
      returnInfo.type === 'cancel' &&
      retry === 0
    ) {

      setMessage(
        'Checkout was cancelled. You can check the payment or try again.'
      )

      setMessageType('info')

      return
    }

    if (!token) {

      setMessage(
        'Please sign in with the same account to verify your payment.'
      )

      setMessageType('info')
      setShowLogin(true)

      return
    }

    let active = true

    const completeVerification = async () => {

      setVerifying(true)
      setMessage('Verifying your payment...')
      setMessageType('info')

      try {

        const data = await verifyPayment(
          returnInfo.orderId
        )

        if (!active) return

        if (data.alreadyVerified) {

          setMessage(
            'Payment confirmed. Your purchased credits have already been added.'
          )

        } else {

          setMessage(
            `Payment successful! ${data.creditsAdded} credits have been added to your account.`
          )
        }

        setMessageType('success')

        clearPaymentParams()
        setReturnInfo(null)

      } catch (error) {

        if (!active) return

        if (error.status === 409) {

          setMessage(
            'Payment is not confirmed yet. Please try verifying again.'
          )

        } else if (error.status === 404) {

          setMessage(
            'Payment not found. Please sign in using the original purchasing account.'
          )

        } else {

          setMessage(
            error.message || 'Unable to verify payment.'
          )
        }

        setMessageType('error')

      } finally {

        if (active) {
          setVerifying(false)
        }
      }
    }

    completeVerification()

    return () => {
      active = false
    }

  }, [
    returnInfo,
    token,
    retry,
    verifyPayment,
    setShowLogin
  ])

  // Purchase credit package

  const handlePurchase = async (plan) => {

    if (!user || !token) {

      setShowLogin(true)
      setMessage('Please sign in to purchase credits.')
      setMessageType('info')

      return
    }

    if (purchaseLock.current || verifying) {
      return
    }

    purchaseLock.current = true

    setLoadingPlan(plan.id)
    setMessage(`Creating ${plan.name} payment order...`)
    setMessageType('info')

    try {

      const data = await createPaymentOrder(plan.id)

      if (!data.checkoutUrl) {
        throw new Error('Checkout URL was not received')
      }

      const checkout = new URL(data.checkoutUrl)

      // Only allow Safepay sandbox checkout

      if (
        checkout.origin !==
          'https://sandbox.api.getsafepay.com' ||
        !checkout.pathname.startsWith('/embedded/')
      ) {
        throw new Error('Invalid checkout URL')
      }

      setMessage('Redirecting to Safepay checkout...')

      window.location.assign(checkout.toString())

    } catch (error) {

      setMessage(
        error.message || 'Unable to create payment order.'
      )

      setMessageType('error')
      setLoadingPlan(null)

      purchaseLock.current = false
    }
  }

  // Retry payment verification

  const handleRetry = () => {

    if (verifying) return

    setRetry(previous => previous + 1)
  }

  const dismissReturn = () => {

    clearPaymentParams()
    setReturnInfo(null)
    setMessage('')
  }

  const awaitingVerification =
    returnInfo?.valid &&
    (
      returnInfo.type === 'return' ||
      retry > 0
    )

  return (

    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="min-h-[80vh] py-16"
    >

      <h1 className="text-4xl sm:text-5xl font-bold text-center text-slate-900">
        Choose Your Credit Plan
      </h1>

      <p className="text-center text-slate-600 mt-4">
        Purchase credits to generate more AI images.
      </p>

      {user && (
        <div className="flex justify-center mt-5">
          <span className="bg-indigo-100 text-indigo-700 rounded-full px-5 py-2 font-semibold">
            Available Credits: {credit}
          </span>
        </div>
      )}

      <div className="flex justify-center mt-4">
        <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-4 py-2">
          Sandbox Mode — Test Payments Only
        </span>
      </div>

      {message && (

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className={`max-w-xl mx-auto mt-8 p-5 rounded-2xl border text-center ${
            messageType === 'success'
              ? 'bg-green-50 border-green-200 text-green-700'
              : messageType === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-indigo-50 border-indigo-200 text-indigo-700'
          }`}
        >

          <p className="font-medium">
            {message}
          </p>

          {returnInfo?.valid && !verifying && (

            <button
              onClick={handleRetry}
              className="mt-4 px-6 py-2 rounded-full bg-indigo-700 text-white hover:bg-indigo-800 transition"
            >
              {token
                ? 'Verify Payment'
                : 'Sign In to Verify'}
            </button>

          )}

          {returnInfo &&
            (
              returnInfo.type === 'cancel' ||
              !returnInfo.valid
            ) &&
            !verifying && (

              <button
                onClick={dismissReturn}
                className="block mx-auto mt-3 text-sm underline"
              >
                Dismiss
              </button>

            )}

          {verifying && (
            <div className="flex justify-center mt-4">
              <div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-700 rounded-full animate-spin" />
            </div>
          )}

        </motion.div>

      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14">

        {plans.map((plan, index) => (

          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: index * 0.15
            }}
            whileHover={{ scale: 1.03 }}
            className="bg-white border border-indigo-200 rounded-3xl p-8 shadow-lg hover:shadow-xl"
          >

            <h2 className="text-2xl font-bold text-indigo-700">
              {plan.name}
            </h2>

            <p className="text-slate-500 mt-2">
              {plan.description}
            </p>

            <div className="mt-8">

              <span className="text-5xl font-bold text-slate-900">
                ${plan.price}
              </span>

              <span className="text-sm text-slate-500">
                {' '}USD
              </span>

            </div>

            <hr className="border-indigo-100 my-6" />

            <p className="text-lg font-semibold text-slate-700">
              {plan.credits.toLocaleString()} image credits
            </p>

            <p className="text-sm text-slate-500 mt-3">
              1 credit per successful image generation
            </p>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePurchase(plan)}
              disabled={
                Boolean(loadingPlan) ||
                verifying ||
                Boolean(awaitingVerification)
              }
              className="w-full bg-indigo-700 text-white rounded-full py-3 mt-8 hover:bg-indigo-800 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >

              {loadingPlan === plan.id
                ? 'Processing...'
                : user
                ? 'Purchase'
                : 'Get Started'}

            </motion.button>

          </motion.div>

        ))}

      </div>

      <p className="text-center text-sm text-slate-500 mt-10">
        Secure checkout powered by Safepay.
        Credits are added after server-side payment verification.
      </p>

    </motion.section>
  )
}

export default BuyCredit