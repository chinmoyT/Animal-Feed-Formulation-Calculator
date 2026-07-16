import { useDraggable } from '@dnd-kit/core'

function BucketItem({ ingredient }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `bucket-${ingredient.id}`,
    data: { ingredientId: ingredient.id },
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bucket-item${isDragging ? ' dragging' : ''}`}
    >
      <span className="bucket-item-handle">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="6" r="1.6" />
          <circle cx="15" cy="6" r="1.6" />
          <circle cx="9" cy="12" r="1.6" />
          <circle cx="15" cy="12" r="1.6" />
          <circle cx="9" cy="18" r="1.6" />
          <circle cx="15" cy="18" r="1.6" />
        </svg>
      </span>
      <span className="bucket-item-body">
        <span className="bucket-item-name">{ingredient.name}</span>
        <span className="bucket-item-price">{Number(ingredient.pricePerKg).toFixed(2)} / kg</span>
      </span>
    </div>
  )
}

export default function IngredientBucket({ ingredients }) {
  return (
    <div className="panel bucket-panel">
      <h3>Ingredient Bucket</h3>
      <p className="hint" style={{ marginBottom: 12 }}>
        Drag an ingredient onto the board
      </p>
      <div className="bucket-list">
        {ingredients.map((ing) => (
          <BucketItem key={ing.id} ingredient={ing} />
        ))}
        {ingredients.length === 0 && <div className="hint">All ingredients are on the board</div>}
      </div>
    </div>
  )
}
