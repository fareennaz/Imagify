import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

function GenerateBtn() {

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
    <section className="py-20">

      <div className="bg-linear-to-r from-indigo-700 to-purple-700 rounded-3xl px-6 py-16 text-center shadow-xl">

        <h2 className="text-3xl sm:text-5xl font-bold text-white">
          Ready to bring your ideas to life?
        </h2>

        <p className="text-indigo-100 mt-5 max-w-xl mx-auto">
          Explore your creativity and transform your imagination
          into beautiful AI-generated images.
        </p>

        <button
          onClick={onClickHandler}
          className="inline-block mt-8 bg-white text-indigo-700 font-semibold px-8 py-3 rounded-full hover:scale-105 hover:bg-indigo-50 transition duration-300 cursor-pointer"
        >
          Generate Images ✨
        </button>

      </div>

    </section>
  )
}

export default GenerateBtn