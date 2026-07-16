import { useEffect, useMemo, useState } from 'react'
import { DndContext } from '@dnd-kit/core'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { DEFAULT_OVERHEAD_PER_KG, summarizeFormulation } from '../lib/calculations'
import { exportToExcel, exportToPDF } from '../lib/export'
import IngredientBucket from './IngredientBucket'
import FormulationDropZone from './FormulationDropZone'
import SummaryPanel from './SummaryPanel'
import FormulationSelector from './FormulationSelector'

const emptyFormulation = { id: null, name: '', items: [] }

export default function FormulationBoard({ ingredients, ingredientsById }) {
  const [formulations, setFormulations] = useState([])
  const [current, setCurrent] = useState(emptyFormulation)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [overheadPerKg, setOverheadPerKg] = useState(DEFAULT_OVERHEAD_PER_KG)

  useEffect(() => {
    const q = query(collection(db, 'formulations'), orderBy('name'))
    return onSnapshot(q, (snap) => {
      setFormulations(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  }, [])

  useEffect(() => {
    return onSnapshot(doc(db, 'settings', 'overhead'), (snap) => {
      if (snap.exists() && typeof snap.data().perKg === 'number') {
        setOverheadPerKg(snap.data().perKg)
      }
    })
  }, [])

  async function handleOverheadChange(value) {
    const perKg = Number(value)
    if (Number.isNaN(perKg) || perKg < 0) return
    setOverheadPerKg(perKg)
    await setDoc(doc(db, 'settings', 'overhead'), { perKg }, { merge: true })
  }

  const usedIds = useMemo(() => new Set(current.items.map((i) => i.ingredientId)), [current.items])
  const availableIngredients = useMemo(
    () => ingredients.filter((ing) => !usedIds.has(ing.id)),
    [ingredients, usedIds]
  )

  const summary = useMemo(
    () => summarizeFormulation(current.items, ingredientsById, overheadPerKg),
    [current.items, ingredientsById, overheadPerKg]
  )

  function handleDragEnd(event) {
    const { active, over } = event
    if (!over || over.id !== 'formulation-dropzone') return
    const ingredientId = active.data.current?.ingredientId
    if (!ingredientId || usedIds.has(ingredientId)) return
    setCurrent((prev) => ({
      ...prev,
      items: [...prev.items, { ingredientId, kg: 0 }],
    }))
  }

  function handleKgChange(ingredientId, value) {
    setCurrent((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.ingredientId === ingredientId ? { ...i, kg: value } : i)),
    }))
  }

  function handleRemove(ingredientId) {
    setCurrent((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.ingredientId !== ingredientId),
    }))
  }

  function handleNew() {
    setCurrent(emptyFormulation)
    setError('')
  }

  function handleLoad(id) {
    if (!id) {
      handleNew()
      return
    }
    const found = formulations.find((f) => f.id === id)
    if (found) {
      setCurrent({ id: found.id, name: found.name, items: found.items || [] })
      setError('')
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this formulation?')) return
    await deleteDoc(doc(db, 'formulations', id))
    if (current.id === id) handleNew()
  }

  async function handleSave() {
    setError('')
    const name = current.name.trim()
    if (!name) {
      setError('Give this formulation a name before saving')
      return
    }
    if (!summary.isBalanced) {
      setError(
        `Total weight must be 1000 kg to save (currently ${summary.totalKg.toFixed(1)} kg)`
      )
      return
    }

    setSaving(true)
    const payload = {
      name,
      items: current.items.map((i) => ({ ingredientId: i.ingredientId, kg: Number(i.kg) || 0 })),
      updatedAt: serverTimestamp(),
    }

    try {
      if (current.id) {
        await updateDoc(doc(db, 'formulations', current.id), payload)
      } else {
        const ref = await addDoc(collection(db, 'formulations'), {
          ...payload,
          createdAt: serverTimestamp(),
        })
        setCurrent((prev) => ({ ...prev, id: ref.id }))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="panel formulation-toolbar">
        <input
          className="formulation-name-input"
          placeholder="Formulation name"
          value={current.name}
          onChange={(e) => setCurrent((prev) => ({ ...prev, name: e.target.value }))}
        />
        <FormulationSelector
          formulations={formulations}
          currentId={current.id}
          onLoad={handleLoad}
          onNew={handleNew}
          onDelete={handleDelete}
        />
        <button type="button" className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : current.id ? 'Save' : 'Save (new)'}
        </button>
        <span className="toolbar-divider" />
        <button
          type="button"
          className="btn-ghost"
          disabled={current.items.length === 0}
          onClick={() => exportToPDF(current, current.items, ingredientsById, summary)}
        >
          Export PDF
        </button>
        <button
          type="button"
          className="btn-ghost"
          disabled={current.items.length === 0}
          onClick={() => exportToExcel(current, current.items, ingredientsById, summary)}
        >
          Export Excel
        </button>
      </div>
      {error && <div className="error-text">{error}</div>}

      <div className="formulation-layout">
        <IngredientBucket ingredients={availableIngredients} />
        <div className="panel board-panel">
          <h3>Formulation Board (target 1000 kg)</h3>
          <FormulationDropZone
            items={current.items}
            ingredientsById={ingredientsById}
            onKgChange={handleKgChange}
            onRemove={handleRemove}
          />
        </div>
        <SummaryPanel summary={summary} onOverheadChange={handleOverheadChange} />
      </div>
    </DndContext>
  )
}
