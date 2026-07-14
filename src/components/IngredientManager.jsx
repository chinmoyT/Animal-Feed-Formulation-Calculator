import { useState } from 'react'
import { addDoc, collection, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'

const emptyForm = { name: '', pricePerKg: '', protein: '', fat: '', fiber: '' }

export default function IngredientManager({ ingredients }) {
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const name = form.name.trim()
    if (!name) {
      setError('Name is required')
      return
    }
    const payload = {
      name,
      pricePerKg: Number(form.pricePerKg) || 0,
      protein: Number(form.protein) || 0,
      fat: Number(form.fat) || 0,
      fiber: Number(form.fiber) || 0,
    }

    if (editingId) {
      await updateDoc(doc(db, 'ingredients', editingId), payload)
    } else {
      await addDoc(collection(db, 'ingredients'), payload)
    }
    resetForm()
  }

  function startEdit(ingredient) {
    setEditingId(ingredient.id)
    setForm({
      name: ingredient.name,
      pricePerKg: ingredient.pricePerKg,
      protein: ingredient.protein,
      fat: ingredient.fat,
      fiber: ingredient.fiber,
    })
  }

  async function handleDelete(id) {
    if (!confirm('Delete this ingredient? Any formulations using it will show a missing ingredient.')) return
    await deleteDoc(doc(db, 'ingredients', id))
  }

  return (
    <div className="panel">
      <h2>Ingredients</h2>

      <form className="ingredient-form" onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Price / kg"
          value={form.pricePerKg}
          onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Protein %"
          value={form.protein}
          onChange={(e) => setForm({ ...form, protein: e.target.value })}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Fat %"
          value={form.fat}
          onChange={(e) => setForm({ ...form, fat: e.target.value })}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Fiber %"
          value={form.fiber}
          onChange={(e) => setForm({ ...form, fiber: e.target.value })}
        />
        <button type="submit">{editingId ? 'Update' : 'Add'}</button>
        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>
      {error && <div className="error-text">{error}</div>}

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Price/kg</th>
            <th>Protein %</th>
            <th>Fat %</th>
            <th>Fiber %</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {ingredients.map((ing) => (
            <tr key={ing.id}>
              <td>{ing.name}</td>
              <td>{Number(ing.pricePerKg).toFixed(2)}</td>
              <td>{Number(ing.protein).toFixed(2)}</td>
              <td>{Number(ing.fat).toFixed(2)}</td>
              <td>{Number(ing.fiber).toFixed(2)}</td>
              <td>
                <button onClick={() => startEdit(ing)}>Edit</button>
                <button onClick={() => handleDelete(ing.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {ingredients.length === 0 && (
            <tr>
              <td colSpan={6}>No ingredients yet. Add one above.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
