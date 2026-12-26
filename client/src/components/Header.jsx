import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { AppContext } from '../context/AppContext'

function Header() {

  const { user, setShowLogin } = useContext(AppContext)
  const navigate = useNavigate()

  const onClickHandler = () => {
    if (user) {
      navigate('/result')
    } else {
      setShowLogin(true)
    }
  }

  return (
    <section className="flex flex-col items-center text-center py-24">

      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-4xl sm:text-6xl lg:text-7xl font-bold max-w-4xl leading-tight text-slate-900"
      >
        Transform your imagination into
        <span className="text-indigo-600">
          {' '}stunning images.
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="mt-6 max-w-xl text-slate-600 text-base sm:text-lg"
      >
        Turn your ideas into unique AI-generated artwork.
        Simply describe what you imagine and bring it to life.
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClickHandler}
        className="mt-8 bg-indigo-700 text-white px-8 py-3 rounded-full shadow-lg hover:bg-indigo-800 cursor-pointer"
      >
        Generate Images ✨
      </motion.button>

    </section>
  )
}

export default Header