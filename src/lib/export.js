import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { percentOfBatch } from './calculations'

function buildRows(items, ingredientsById) {
  return items.map((item) => {
    const ingredient = ingredientsById.get(item.ingredientId)
    const kg = Number(item.kg) || 0
    const price = ingredient ? Number(ingredient.pricePerKg) || 0 : 0
    return {
      name: ingredient ? ingredient.name : 'Missing ingredient',
      kg,
      percent: percentOfBatch(kg),
      pricePerKg: price,
      cost: kg * price,
    }
  })
}

export function exportToPDF(formulation, items, ingredientsById, summary) {
  const rows = buildRows(items, ingredientsById)
  const docPdf = new jsPDF()

  docPdf.setFontSize(16)
  docPdf.text(formulation.name || 'Untitled formulation', 14, 18)

  autoTable(docPdf, {
    startY: 24,
    head: [['Ingredient', 'Kg', '% of batch', 'Price/kg', 'Cost']],
    body: rows.map((r) => [
      r.name,
      r.kg.toFixed(1),
      r.percent.toFixed(1) + '%',
      r.pricePerKg.toFixed(2),
      r.cost.toFixed(2),
    ]),
  })

  const finalY = docPdf.lastAutoTable.finalY + 10
  docPdf.setFontSize(11)
  docPdf.text(`Total weight: ${summary.totalKg.toFixed(2)} kg`, 14, finalY)
  docPdf.text(`Ingredient cost: ${summary.ingredientCost.toFixed(2)}`, 14, finalY + 7)
  docPdf.text(
    `Overhead cost (@ ${summary.overheadPerKg.toFixed(2)}/kg): ${summary.overheadCost.toFixed(2)}`,
    14,
    finalY + 14
  )
  docPdf.text(`Total cost: ${summary.totalCost.toFixed(2)}`, 14, finalY + 21)
  docPdf.text(`Making cost per kg: ${summary.costPerKg.toFixed(2)}`, 14, finalY + 28)
  docPdf.text(
    `Protein: ${summary.protein.toFixed(2)}%   Fat: ${summary.fat.toFixed(2)}%   Fiber: ${summary.fiber.toFixed(2)}%`,
    14,
    finalY + 35
  )

  docPdf.save(`${formulation.name || 'formulation'}.pdf`)
}

export function exportToExcel(formulation, items, ingredientsById, summary) {
  const rows = buildRows(items, ingredientsById)

  const sheetData = [
    ['Ingredient', 'Kg', '% of batch', 'Price/kg', 'Cost'],
    ...rows.map((r) => [r.name, r.kg, r.percent, r.pricePerKg, r.cost]),
    [],
    ['Total weight (kg)', summary.totalKg],
    ['Ingredient cost', summary.ingredientCost],
    [`Overhead cost (@ ${summary.overheadPerKg.toFixed(2)}/kg)`, summary.overheadCost],
    ['Total cost', summary.totalCost],
    ['Making cost per kg', summary.costPerKg],
    ['Protein %', summary.protein],
    ['Fat %', summary.fat],
    ['Fiber %', summary.fiber],
  ]

  const worksheet = XLSX.utils.aoa_to_sheet(sheetData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Formulation')
  XLSX.writeFile(workbook, `${formulation.name || 'formulation'}.xlsx`)
}
