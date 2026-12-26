import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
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

      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold max-w-4xl leading-tight text-slate-900">
        Transform your imagination into
        <span className="text-indigo-600"> stunning images.</span>
      </h1>

      <p className="mt-6 max-w-xl text-slate-600 text-base sm:text-lg">
        Turn your ideas into unique AI-generated artwork.
        Simply describe what you imagine and bring it to life.
      </p>

      <button
        onClick={onClickHandler}
        className="mt-8 bg-indigo-700 text-white px-8 py-3 rounded-full shadow-lg hover:bg-indigo-800 hover:scale-105 transition duration-300 cursor-pointer"
      >
        Generate Images ✨
      </button>

    </section>
  )
}

export default Header