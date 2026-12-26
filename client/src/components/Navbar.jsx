import { Link, NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 py-5">

      <Link to="/" className="text-3xl font-bold text-indigo-700">
        Imagify
      </Link>

      <div className="flex flex-wrap items-center gap-4 sm:gap-6">

        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/buy">
          Pricing
        </NavLink>

        <Link
          to="/result"
          className="bg-indigo-700 text-white px-5 py-2 rounded-full hover:bg-indigo-800 transition"
        >
          Generate Image
        </Link>

      </div>

    </nav>
  )
}

export default Navbar