import { useContext, useState } from 'react'
import { motion } from 'motion/react'
import { AppContext } from '../context/AppContext'

const plans = [
  {
    id: 'Basic',
    price: 10,
    credits: 100,
    description: 'Ideal for personal projects'
  },
  {
    id: 'Advanced',
    price: 50,
    credits: 500,
    description: 'Ideal for regular creative use'
  },
  {
    id: 'Business',
    price: 250,
    credits: 5000,
    description: 'Ideal for larger creative projects'
  }
]

function BuyCredit() {

  const { user, setShowLogin } = useContext(AppContext)
  const [message, setMessage] = useState('')

  const handlePurchase = (plan) => {

    if (!user) {
      setShowLogin(true)
      setMessage('Please sign in to purchase credits.')
      return
    }

    setMessage(`${plan.id} plan selected. Payment integration is coming soon.`)
  }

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
              {plan.id}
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
              className="w-full bg-indigo-700 text-white rounded-full py-3 mt-8 hover:bg-indigo-800 transition cursor-pointer"
            >
              {user ? 'Purchase' : 'Get Started'}
            </motion.button>

          </motion.div>
        ))}

      </div>

      {message && (
        <p
          role="status"
          className="text-center text-indigo-700 mt-8"
        >
          {message}
        </p>
      )}

    </motion.section>
  )
}

export default BuyCredit