import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="border-t border-indigo-200 py-8 mt-10">

      <div className="flex flex-col md:flex-row items-center justify-between gap-6">

        <Link
          to="/"
          className="text-2xl font-bold text-indigo-700"
        >
          Imagify
        </Link>

        <p className="text-sm text-slate-600 text-center">
          © {new Date().getFullYear()} Imagify. All rights reserved.
        </p>

        <div className="flex items-center gap-5 text-sm text-slate-600">

          <Link to="/" className="hover:text-indigo-700">
            Home
          </Link>

          <Link to="/buy" className="hover:text-indigo-700">
            Pricing
          </Link>

          <a
            href="https://github.com/fareennaz/Imagify"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-700"
          >
            GitHub
          </a>

        </div>

      </div>

    </footer>
  )
}

export default Footer