import { useContext } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { AppContext } from '../context/AppContext'

function Navbar() {

  const {
    user,
    credit,
    isAuthenticated,
    setShowLogin,
    logout
  } = useContext(AppContext)

  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (

    <nav className="flex flex-wrap items-center justify-between gap-4 py-5">

      <Link
        to="/"
        className="text-2xl font-extrabold text-indigo-700 sm:text-3xl"
      >
        Imagify
      </Link>

      <div className="flex flex-wrap items-center gap-3 sm:gap-5">

        {isAuthenticated ? (

          <>

            <NavLink
              to="/gallery"
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-indigo-700 hover:bg-indigo-100'
                }`
              }
            >
              My Gallery
            </NavLink>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/buy')}
              className="flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-700"
            >

              <span aria-hidden="true">
                {'\u2726'}
              </span>

              Credits: {credit}

            </motion.button>

            <div className="flex items-center gap-2">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">

                {user?.name?.charAt(0).toUpperCase() || 'U'}

              </div>

              <span
                title={user?.name}
                className="max-w-32 truncate text-sm font-medium text-slate-700 sm:max-w-48"
              >
                {user?.name}
              </span>

            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="rounded-full bg-slate-800 px-5 py-2 text-sm text-white transition-colors hover:bg-slate-950"
            >
              Logout
            </motion.button>

          </>

        ) : (

          <>

            <Link
              to="/buy"
              className="text-sm font-medium text-slate-700 transition-colors hover:text-indigo-600"
            >
              Pricing
            </Link>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowLogin(true)}
              className="rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              Login
            </motion.button>

          </>

        )}

      </div>

    </nav>

  )
}

export default Navbar