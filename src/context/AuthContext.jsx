import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInAnonymously, signOut } from 'firebase/auth'
import { auth } from '../lib/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined = loading, null = signed out
  const [error, setError] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u))
  }, [])

  async function unlock(password) {
    setError('')
    if (password !== import.meta.env.VITE_APP_PASSWORD) {
      setError('Incorrect password')
      return false
    }
    try {
      await signInAnonymously(auth)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  function lock() {
    return signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, error, unlock, lock }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
