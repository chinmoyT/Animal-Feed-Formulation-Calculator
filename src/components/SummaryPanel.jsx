import { useEffect, useState } from 'react'
import { BATCH_SIZE_KG } from '../lib/calculations'

const BAG_SIZES_KG = [50, 35]

export default function SummaryPanel({ summary, onOverheadChange }) {
  const fillPercent = Math.min((summary.totalKg / BATCH_SIZE_KG) * 100, 100)
  const isOver = summary.totalKg > BATCH_SIZE_KG

  const [overheadInput, setOverheadInput] = useState(String(summary.overheadPerKg))
  const [bagSizeKg, setBagSizeKg] = useState(BAG_SIZES_KG[0])

  useEffect(() => {
    setOverheadInput(String(summary.overheadPerKg))
  }, [summary.overheadPerKg])

  return (
    <div className="panel summary-panel">
      <h3>Batch Summary</h3>

      <div className="summary-hero">
        <div className="summary-hero-label">Making cost per kg</div>
        <div className="summary-hero-value">{summary.costPerKg.toFixed(2)}</div>
      </div>

      <div className="summary-row">
        <span>Ingredient cost/kg</span>
        <span>{summary.ingredientCostPerKg.toFixed(2)}</span>
      </div>
      <div className="summary-row overhead-row">
        <span>Overhead/kg (depreciation, power, labour)</span>
        <span className="overhead-input-wrap">
          <input
            type="number"
            min="0"
            step="0.01"
            value={overheadInput}
            onChange={(e) => setOverheadInput(e.target.value)}
            onBlur={() => {
              const perKg = Number(overheadInput)
              if (overheadInput === '' || Number.isNaN(perKg) || perKg < 0) {
                setOverheadInput(String(summary.overheadPerKg))
              } else {
                onOverheadChange(overheadInput)
              }
            }}
          />
        </span>
      </div>

      <hr />

      <div className={`summary-row${summary.isBalanced ? '' : ' warning'}`}>
        <span>Total weight</span>
        <span>
          {summary.totalKg.toFixed(2)} / {BATCH_SIZE_KG} kg
        </span>
      </div>
      <div className="batch-progress">
        <div
          className={`batch-progress-fill${isOver ? ' over' : ''}`}
          style={{ width: `${fillPercent}%` }}
        />
      </div>
      {!summary.isBalanced && (
        <div className="hint" style={{ color: 'var(--danger)', marginBottom: 4 }}>
          {summary.remainingKg > 0
            ? `${summary.remainingKg.toFixed(2)} kg short of ${BATCH_SIZE_KG} kg`
            : `${Math.abs(summary.remainingKg).toFixed(2)} kg over ${BATCH_SIZE_KG} kg`}
        </div>
      )}

      <div className="summary-row">
        <span>Ingredient cost</span>
        <span>{summary.ingredientCost.toFixed(2)}</span>
      </div>
      <div className="summary-row">
        <span>Overhead cost</span>
        <span>{summary.overheadCost.toFixed(2)}</span>
      </div>
      <div className="summary-row highlight-row">
        <span>Total cost</span>
        <span>{summary.totalCost.toFixed(2)}</span>
      </div>
      <div className="summary-row overhead-row">
        <span>Bag size</span>
        <span className="overhead-input-wrap">
          <select value={bagSizeKg} onChange={(e) => setBagSizeKg(Number(e.target.value))}>
            {BAG_SIZES_KG.map((size) => (
              <option key={size} value={size}>
                {size} kg
              </option>
            ))}
          </select>
        </span>
      </div>
      <div className="summary-row highlight-row">
        <span>Price per bag ({bagSizeKg} kg)</span>
        <span>{(bagSizeKg * summary.costPerKg).toFixed(2)}</span>
      </div>

      <hr />

      <div className="nutrient-grid">
        <div className="nutrient-chip">
          <div className="nutrient-chip-value">{summary.protein.toFixed(2)}%</div>
          <div className="nutrient-chip-label">Protein</div>
        </div>
        <div className="nutrient-chip">
          <div className="nutrient-chip-value">{summary.fat.toFixed(2)}%</div>
          <div className="nutrient-chip-label">Fat</div>
        </div>
        <div className="nutrient-chip">
          <div className="nutrient-chip-value">{summary.fiber.toFixed(2)}%</div>
          <div className="nutrient-chip-label">Fiber</div>
        </div>
      </div>
    </div>
  )
}
