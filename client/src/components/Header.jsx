import { Link } from 'react-router-dom'

function Header() {
  return (
    <section className="flex flex-col items-center text-center py-24">

      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold max-w-4xl leading-tight text-slate-900">
        Transform your imagination into
        <span className="text-indigo-600"> stunning images.</span>
      </h1>

      <p className="mt-6 max-w-xl text-slate-600 text-base sm:text-lg">
        Turn your ideas into unique AI-generated artwork.
        Simply describe what you imagine and bring it to life.
      </p>

      <Link
        to="/result"
        className="mt-8 bg-indigo-700 text-white px-8 py-3 rounded-full shadow-lg hover:bg-indigo-800 hover:scale-105 transition duration-300"
      >
        Generate Images ✨
      </Link>

    </section>
  )
}

export default Header