import { useDroppable } from '@dnd-kit/core'
import { percentOfBatch } from '../lib/calculations'

export default function FormulationDropZone({ items, ingredientsById, onKgChange, onRemove }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'formulation-dropzone' })

  return (
    <div ref={setNodeRef} className={`drop-zone${isOver ? ' drop-zone-over' : ''}`}>
      {items.length === 0 && (
        <div className="hint">Drop ingredients here to build the formulation</div>
      )}
      {items.map((item) => {
        const ingredient = ingredientsById.get(item.ingredientId)
        return (
          <div className="board-row" key={item.ingredientId}>
            <span className="board-row-name">
              {ingredient ? ingredient.name : 'Missing ingredient'}
            </span>
            <span className="board-row-price">
              {ingredient ? Number(ingredient.pricePerKg).toFixed(2) : '--'} / kg
            </span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={item.kg}
              onChange={(e) => onKgChange(item.ingredientId, e.target.value)}
            />
            <span className="board-row-unit">kg</span>
            <span className="board-row-percent">{percentOfBatch(item.kg).toFixed(1)}%</span>
            <button
              type="button"
              className="btn-ghost btn-icon"
              title="Remove"
              onClick={() => onRemove(item.ingredientId)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        )
      })}
    </div>
  )
}
