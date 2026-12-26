import { useContext } from 'react'

import { Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Result from './pages/Result'
import BuyCredit from './pages/BuyCredit'
import MyGallery from './pages/MyGallery'

import Navbar from './components/Navbar'
import Login from './components/Login'

import { AppContext } from './context/AppContext'

function App() {

  const { showLogin } = useContext(AppContext)

  return (

    <div className="min-h-screen px-4 sm:px-10 lg:px-28 bg-linear-to-b from-slate-50 to-indigo-100">

      <Navbar />

      {showLogin && <Login />}

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/result" element={<Result />} />

        <Route path="/buy" element={<BuyCredit />} />

        <Route path="/gallery" element={<MyGallery />} />

      </Routes>

    </div>

  )
}

export default App