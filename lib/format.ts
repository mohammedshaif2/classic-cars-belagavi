export function formatINRShort(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
  return `₹${value.toLocaleString('en-IN')}`
}

export function parsePriceInput(input: string): number {
  const cleaned = input.trim().toUpperCase().replace(/[₹,]/g, '')
  if (cleaned.endsWith('L')) return Math.round(parseFloat(cleaned) * 100000)
  if (cleaned.endsWith('CR')) return Math.round(parseFloat(cleaned) * 10000000)
  const n = parseFloat(cleaned)
  return isNaN(n) ? 0 : Math.round(n)
}