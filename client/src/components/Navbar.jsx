import { useContext } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

function Navbar() {

  const { user, credit, setShowLogin, logout } =
    useContext(AppContext)

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 py-5">

      <Link to="/" className="text-3xl font-bold text-indigo-700">
        Imagify
      </Link>

      {user ? (

        <div className="flex flex-wrap items-center gap-4">

          <Link
            to="/buy"
            className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full"
          >
            Credits: {credit}
          </Link>

          <span>Hello, {user.name}</span>

          <details className="relative">
            <summary className="cursor-pointer bg-indigo-700 text-white px-4 py-2 rounded-full">
              Profile
            </summary>

            <div className="absolute right-0 mt-2 bg-white shadow-lg rounded-lg p-2 z-10">

              <button
                onClick={logout}
                className="px-5 py-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
              >
                Logout
              </button>

            </div>
          </details>

        </div>

      ) : (

        <div className="flex items-center gap-5">

          <NavLink to="/buy">
            Pricing
          </NavLink>

          <button
            onClick={() => setShowLogin(true)}
            className="bg-indigo-700 text-white px-6 py-2 rounded-full hover:bg-indigo-800 transition cursor-pointer"
          >
            Login
          </button>

        </div>

      )}

    </nav>
  )
}

export default Navbar