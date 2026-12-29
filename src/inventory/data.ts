// Sample data taken from the design. Replace with API calls once the server has these endpoints.
import { CATEGORIES, PRODUCTS } from '../cashier/data.ts'

export type Product = {
  id: string
  name: string
  size: string
  barcode: string
  category: string
  cost: number
  price: number
  stock: number
  reorderAt: number
  supplierId: string
}

export type Supplier = {
  id: string
  name: string
  contact: string
  phone: string
  address: string
  terms: string
  delivery: string
}

export type PoStatus = 'Draft' | 'Sent' | 'Receiving' | 'Received'
export type PoLine = { productId: string; qty: number; cost: number }
export type Count = { delivered: number; damaged: number }

export type PurchaseOrder = {
  number: number
  supplierId: string
  date: string // YYYY-MM-DD
  status: PoStatus
  lines: PoLine[]
  counts?: Record<string, Count>
}

export type Adjustment = { id: number; date: string; productId: string; qty: number; reason: string; note: string }

/** EAN-13 check digit for the first 12 digits. */
export function withCheckDigit(digits: string) {
  const sum = [...digits].reduce((total, d, i) => total + Number(d) * (i % 2 ? 3 : 1), 0)
  return digits + ((10 - (sum % 10)) % 10)
}

export const barcodeFor = (n: number) => withCheckDigit(`200000${String(n).padStart(6, '0')}`)

// cost, stock, reorder level, supplier
const DETAILS: Record<string, [number, number, number, string]> = {
  rice: [250, 18, 25, 'metro'],
  oil: [80, 14, 20, 'metro'],
  sugar: [72, 12, 20, 'metro'],
  noodles: [12, 240, 60, 'luzon'],
  sardines: [19, 96, 40, 'luzon'],
  beef: [39, 72, 30, 'luzon'],
  eggs: [92, 9, 15, 'bukid'],
  bananas: [52, 22, 10, 'bukid'],
  water: [9, 180, 48, 'island'],
  soda: [60, 40, 24, 'island'],
  powder: [98, 31, 12, 'homecare'],
  soap: [35, 64, 24, 'homecare'],
}

export const SAMPLE_CATEGORIES: string[] = CATEGORIES.map((c) => c.label)

export const SAMPLE_PRODUCTS: Product[] = PRODUCTS.map((p, i) => {
  const [cost, stock, reorderAt, supplierId] = DETAILS[p.id]
  const category = CATEGORIES.find((c) => c.id === p.category)!.label
  return { id: p.id, name: p.name, size: p.size, price: p.price, barcode: barcodeFor(i + 1), category, cost, stock, reorderAt, supplierId }
})

const supplier = (id: string, name: string, contact: string, terms: string, delivery: string): Supplier =>
  ({ id, name, contact, terms, delivery, phone: '[supplier phone]', address: '[supplier address]' })

export const SAMPLE_SUPPLIERS: Supplier[] = [
  supplier('metro', 'Metro Dry Goods', 'Ana Cruz', '7 days', '2 days'),
  supplier('luzon', 'Luzon Canned Foods', 'Ben Santos', '15 days', '3 days'),
  supplier('bukid', 'Bukid Fresh Supply', 'Carla Reyes', 'Cash', '1 day'),
  supplier('island', 'Island Beverages', 'Dino Garcia', '7 days', '2 days'),
  supplier('homecare', 'Home Care Trading', 'Ella Flores', '30 days', '5 days'),
]

const line = (productId: string, qty: number, cost: number): PoLine => ({ productId, qty, cost })

export const SAMPLE_ORDERS: PurchaseOrder[] = [
  { number: 233, supplierId: 'luzon', date: '2026-12-29', status: 'Draft', lines: [line('noodles', 72, 12), line('sardines', 96, 19), line('beef', 48, 39)] },
  { number: 232, supplierId: 'bukid', date: '2026-12-29', status: 'Sent', lines: [line('eggs', 15, 92)] },
  {
    number: 231,
    supplierId: 'metro',
    date: '2026-12-27',
    status: 'Receiving',
    lines: [line('rice', 40, 250), line('sugar', 30, 72), line('oil', 24, 80)],
    counts: { rice: { delivered: 40, damaged: 0 }, sugar: { delivered: 28, damaged: 0 }, oil: { delivered: 24, damaged: 1 } },
  },
  { number: 230, supplierId: 'island', date: '2026-12-22', status: 'Received', lines: [line('water', 120, 9), line('soda', 36, 60)] },
]
