import { productById } from './data.ts'

export type Line = { id: string; qty: number }

const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const peso = (amount: number) => `${amount < 0 ? '−' : ''}₱${format.format(Math.abs(amount))}`

export const countItems = (lines: Line[]) => lines.reduce((sum, l) => sum + l.qty, 0)

export const lineTotal = (line: Line) => productById(line.id).price * line.qty

// Shelf prices already include 12% VAT.
export function totals(lines: Line[]) {
  let taxed = 0
  let exempt = 0
  for (const line of lines) {
    if (productById(line.id).vatExempt) exempt += lineTotal(line)
    else taxed += lineTotal(line)
  }
  const vatable = Math.round((taxed / 1.12) * 100) / 100
  return { vatable, vat: taxed - vatable, exempt, total: taxed + exempt }
}

export const time = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
