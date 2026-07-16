export default function FormulationSelector({ formulations, currentId, onLoad, onNew, onDelete }) {
  return (
    <div className="formulation-selector">
      <select value={currentId || ''} onChange={(e) => onLoad(e.target.value)}>
        <option value="">-- New formulation --</option>
        {formulations.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
      <button type="button" className="btn-ghost" onClick={onNew}>
        New
      </button>
      {currentId && (
        <button type="button" className="btn-danger" onClick={() => onDelete(currentId)}>
          Delete
        </button>
      )}
    </div>
  )
}
