import { BATCH_SIZE_KG } from '../lib/calculations'

export default function SummaryPanel({ summary }) {
  return (
    <div className="panel summary-panel">
      <h3>Batch Summary</h3>
      <div className={`summary-row${summary.isBalanced ? '' : ' warning'}`}>
        <span>Total weight</span>
        <span>
          {summary.totalKg.toFixed(1)} / {BATCH_SIZE_KG} kg
          {!summary.isBalanced &&
            ` (${summary.remainingKg > 0 ? summary.remainingKg.toFixed(1) + ' kg short' : Math.abs(summary.remainingKg).toFixed(1) + ' kg over'})`}
        </span>
      </div>
      <div className="summary-row">
        <span>Total cost</span>
        <span>{summary.totalCost.toFixed(2)}</span>
      </div>
      <div className="summary-row highlight">
        <span>Cost per kg</span>
        <span>{summary.costPerKg.toFixed(2)}</span>
      </div>
      <hr />
      <div className="summary-row">
        <span>Protein</span>
        <span>{summary.protein.toFixed(2)}%</span>
      </div>
      <div className="summary-row">
        <span>Fat</span>
        <span>{summary.fat.toFixed(2)}%</span>
      </div>
      <div className="summary-row">
        <span>Fiber</span>
        <span>{summary.fiber.toFixed(2)}%</span>
      </div>
    </div>
  )
}
