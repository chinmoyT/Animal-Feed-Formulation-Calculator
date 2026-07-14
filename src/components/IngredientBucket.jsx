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
      <span className="bucket-item-name">{ingredient.name}</span>
      <span className="bucket-item-price">{Number(ingredient.pricePerKg).toFixed(2)}/kg</span>
    </div>
  )
}

export default function IngredientBucket({ ingredients }) {
  return (
    <div className="panel bucket-panel">
      <h3>Ingredient Bucket</h3>
      <p className="hint">Drag an ingredient onto the board</p>
      <div className="bucket-list">
        {ingredients.map((ing) => (
          <BucketItem key={ing.id} ingredient={ing} />
        ))}
        {ingredients.length === 0 && <div className="hint">All ingredients are on the board</div>}
      </div>
    </div>
  )
}
