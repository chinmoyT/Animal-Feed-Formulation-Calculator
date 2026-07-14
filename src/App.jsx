import { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from './lib/firebase'
import { AuthProvider, useAuth } from './context/AuthContext'
import PasswordGate from './components/PasswordGate'
import IngredientManager from './components/IngredientManager'
import FormulationBoard from './components/FormulationBoard'

function AuthedApp() {
  const { lock } = useAuth()
  const [tab, setTab] = useState('formulations')
  const [ingredients, setIngredients] = useState([])

  useEffect(() => {
    const q = query(collection(db, 'ingredients'), orderBy('name'))
    return onSnapshot(q, (snap) => {
      setIngredients(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  }, [])

  const ingredientsById = useMemo(() => new Map(ingredients.map((i) => [i.id, i])), [ingredients])

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Feed Price Calculator</h1>
        <nav>
          <button
            className={tab === 'formulations' ? 'active' : ''}
            onClick={() => setTab('formulations')}
          >
            Formulations
          </button>
          <button
            className={tab === 'ingredients' ? 'active' : ''}
            onClick={() => setTab('ingredients')}
          >
            Ingredients
          </button>
        </nav>
        <button className="lock-button" onClick={lock}>
          Lock
        </button>
      </header>

      <main>
        {tab === 'ingredients' ? (
          <IngredientManager ingredients={ingredients} />
        ) : (
          <FormulationBoard ingredients={ingredients} ingredientsById={ingredientsById} />
        )}
      </main>
    </div>
  )
}

function Gate() {
  const { user } = useAuth()
  if (user === undefined) return <div className="loading-screen">Loading...</div>
  if (!user) return <PasswordGate />
  return <AuthedApp />
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}
