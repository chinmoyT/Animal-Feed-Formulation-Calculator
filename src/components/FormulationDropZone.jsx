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
            <input
              type="number"
              min="0"
              step="0.1"
              value={item.kg}
              onChange={(e) => onKgChange(item.ingredientId, e.target.value)}
            />
            <span className="board-row-unit">kg</span>
            <span className="board-row-percent">{percentOfBatch(item.kg).toFixed(1)}%</span>
            <button type="button" onClick={() => onRemove(item.ingredientId)}>
              Remove
            </button>
          </div>
        )
      })}
    </div>
  )
}
