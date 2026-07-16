export const BATCH_SIZE_KG = 1000
export const BATCH_TOLERANCE_KG = 0.01

export const DEFAULT_OVERHEAD_PER_KG = 2.1

export function summarizeFormulation(items, ingredientsById, overheadPerKg = 0) {
  let totalKg = 0
  let ingredientCost = 0
  let proteinWeighted = 0
  let fatWeighted = 0
  let fiberWeighted = 0

  for (const item of items) {
    const ingredient = ingredientsById.get(item.ingredientId)
    if (!ingredient) continue
    const kg = Number(item.kg) || 0
    totalKg += kg
    ingredientCost += kg * (Number(ingredient.pricePerKg) || 0)
    proteinWeighted += kg * (Number(ingredient.protein) || 0)
    fatWeighted += kg * (Number(ingredient.fat) || 0)
    fiberWeighted += kg * (Number(ingredient.fiber) || 0)
  }

  const overheadCost = totalKg * overheadPerKg
  const totalCost = ingredientCost + overheadCost
  const ingredientCostPerKg = totalKg > 0 ? ingredientCost / totalKg : 0
  const costPerKg = totalKg > 0 ? totalCost / totalKg : 0
  const protein = totalKg > 0 ? proteinWeighted / totalKg : 0
  const fat = totalKg > 0 ? fatWeighted / totalKg : 0
  const fiber = totalKg > 0 ? fiberWeighted / totalKg : 0

  return {
    totalKg,
    ingredientCost,
    ingredientCostPerKg,
    overheadPerKg,
    overheadCost,
    totalCost,
    costPerKg,
    protein,
    fat,
    fiber,
    remainingKg: BATCH_SIZE_KG - totalKg,
    isBalanced: Math.abs(totalKg - BATCH_SIZE_KG) <= BATCH_TOLERANCE_KG,
  }
}

export function percentOfBatch(kg) {
  return (Number(kg) / BATCH_SIZE_KG) * 100
}
