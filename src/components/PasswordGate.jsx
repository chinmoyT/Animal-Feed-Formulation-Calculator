import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function PasswordGate() {
  const { unlock, error } = useAuth()
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    await unlock(password)
    setSubmitting(false)
  }

  return (
    <div className="gate-screen">
      <form className="gate-card" onSubmit={handleSubmit}>
        <h1>Feed Price Calculator</h1>
        <p>Enter password to continue</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        {error && <div className="error-text">{error}</div>}
        <button type="submit" disabled={submitting || !password}>
          {submitting ? 'Checking...' : 'Unlock'}
        </button>
      </form>
    </div>
  )
}
