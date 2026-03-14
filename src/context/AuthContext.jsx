import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('emp_user')
    return saved ? JSON.parse(saved) : null
  })

  useEffect(() => {
    if (user) {
      localStorage.setItem('emp_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('emp_user')
    }
  }, [user])

  function login(username, password) {
    if (username === 'testuser' && password === 'Test123') {
      const userData = { username, loggedAt: Date.now() }
      setUser(userData)
      return true
    }
    return false
  }

  function logout() {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}