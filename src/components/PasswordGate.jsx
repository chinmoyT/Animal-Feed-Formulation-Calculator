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
        <span className="app-brand-mark">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2c-4 3-7 7-7 11a7 7 0 0 0 14 0c0-4-3-8-7-11Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M12 22V11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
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
