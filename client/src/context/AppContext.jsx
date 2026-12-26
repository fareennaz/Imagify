import { createContext, useContext, useRef, useState } from 'react'
import { api } from '../services/api'

export const AppContext = createContext()

export const AppContextProvider = ({ children }) => {

  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [credit, setCredit] = useState(0)
  const [showLogin, setShowLogin] = useState(false)

  const tokenRef = useRef(null)

  // Save authenticated user session
  const saveSession = (data) => {
    tokenRef.current = data.token

    setToken(data.token)
    setUser(data.user)
    setCredit(data.user.creditBalance)
    setShowLogin(false)

    return data
  }

  // Register user
  const registerUser = async (details) => {
    const data = await api.register(details)

    return saveSession(data)
  }

  // Login user
  const loginUser = async (details) => {
    const data = await api.login(details)

    return saveSession(data)
  }

  // Logout user
  const logout = () => {
    tokenRef.current = null

    setToken(null)
    setUser(null)
    setCredit(0)
    setShowLogin(false)
  }

  // Load real credit balance
  const loadCredits = async () => {
    const currentToken = tokenRef.current

    if (!currentToken) {
      return 0
    }

    try {
      const data = await api.getCredits(currentToken)

      if (tokenRef.current === currentToken) {
        setCredit(data.creditBalance)
      }

      return data.creditBalance

    } catch (error) {

      if (
        error.status === 401 &&
        tokenRef.current === currentToken
      ) {
        logout()
      }

      throw error
    }
  }

  // Generate real AI image
  const generateImage = async (prompt) => {
    const currentToken = tokenRef.current

    if (!currentToken) {
      setShowLogin(true)
      throw new Error('Please login first')
    }

    try {
      const data = await api.generateImage(
        prompt,
        currentToken
      )

      if (tokenRef.current === currentToken) {
        setCredit(data.creditBalance)
      }

      return data

    } catch (error) {

      if (tokenRef.current === currentToken) {

        if (error.status === 401) {
          logout()
          setShowLogin(true)
        }

        if (typeof error.data?.creditBalance === 'number') {
          setCredit(error.data.creditBalance)
        }
      }

      throw error
    }
  }

  const value = {
    user,
    setUser,
    token,
    credit,
    setCredit,
    showLogin,
    setShowLogin,
    registerUser,
    loginUser,
    logout,
    loadCredits,
    generateImage,
    isAuthenticated: Boolean(user && token)
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  return useContext(AppContext)
}

export { AppContextProvider as AppProvider }

export default AppContextProvider