import { createContext, useState } from 'react'

export const AppContext = createContext(null)

function AppContextProvider({ children }) {

  const [user, setUser] = useState(null)
  const [showLogin, setShowLogin] = useState(false)
  const [credit, setCredit] = useState(0)

  const logout = () => {
    setUser(null)
    setCredit(0)
  }

  const value = {
    user,
    setUser,
    showLogin,
    setShowLogin,
    credit,
    setCredit,
    logout
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export default AppContextProvider