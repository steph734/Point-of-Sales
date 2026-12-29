import { useEffect, useReducer } from 'react'
import {
  barcodeFor, SAMPLE_CATEGORIES, SAMPLE_ORDERS, SAMPLE_PRODUCTS, SAMPLE_SUPPLIERS,
  type Adjustment, type Count, type PoLine, type Product, type PurchaseOrder, type Supplier,
} from './data.ts'

export type Inventory = {
  categories: string[]
  products: Product[]
  suppliers: Supplier[]
  orders: PurchaseOrder[]
  adjustments: Adjustment[]
}

const SAMPLE: Inventory = {
  categories: SAMPLE_CATEGORIES,
  products: SAMPLE_PRODUCTS,
  suppliers: SAMPLE_SUPPLIERS,
  orders: SAMPLE_ORDERS,
  adjustments: [],
}

export type Action =
  | { type: 'addCategory'; name: string }
  | { type: 'addProduct'; product: Omit<Product, 'id' | 'barcode'>; barcode: string }
  | { type: 'saveSupplier'; supplier: Supplier }
  | { type: 'createOrder'; supplierId: string; lines: PoLine[] }
  | { type: 'sendOrder'; number: number }
  | { type: 'saveCounts'; number: number; counts: Record<string, Count> }
  | { type: 'post'; number: number; counts: Record<string, Count> }
  | { type: 'adjust'; productId: string; qty: number; reason: string; note: string }

export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time

const updateOrder = (state: Inventory, number: number, change: Partial<PurchaseOrder>) => ({
  ...state,
  orders: state.orders.map((o) => (o.number === number ? { ...o, ...change } : o)),
})

const adjustment = (state: Inventory, entry: Omit<Adjustment, 'id' | 'date'>): Adjustment =>
  ({ ...entry, id: state.adjustments.length + 1, date: today() })

function reducer(state: Inventory, action: Action): Inventory {
  switch (action.type) {
    case 'addCategory':
      return state.categories.some((c) => c.toLowerCase() === action.name.toLowerCase())
        ? state
        : { ...state, categories: [...state.categories, action.name] }
    case 'addProduct': {
      const n = state.products.length + 1
      const barcode = action.barcode || barcodeFor(n)
      return { ...state, products: [...state.products, { ...action.product, id: `p${n}`, barcode }] }
    }
    case 'saveSupplier': {
      const exists = state.suppliers.some((s) => s.id === action.supplier.id)
      return {
        ...state,
        suppliers: exists
          ? state.suppliers.map((s) => (s.id === action.supplier.id ? action.supplier : s))
          : [...state.suppliers, action.supplier],
      }
    }
    case 'createOrder': {
      const number = Math.max(0, ...state.orders.map((o) => o.number)) + 1
      const order: PurchaseOrder = { number, supplierId: action.supplierId, date: today(), status: 'Draft', lines: action.lines }
      return { ...state, orders: [order, ...state.orders] }
    }
    case 'sendOrder':
      return updateOrder(state, action.number, { status: 'Sent' })
    case 'saveCounts':
      return updateOrder(state, action.number, { status: 'Receiving', counts: action.counts })
    case 'post': {
      const order = state.orders.find((o) => o.number === action.number)
      if (!order || order.status === 'Received') return state
      let next = updateOrder(state, order.number, { status: 'Received', counts: action.counts })
      for (const { productId } of order.lines) {
        const { delivered, damaged } = action.counts[productId] ?? { delivered: 0, damaged: 0 }
        next = {
          ...next,
          products: next.products.map((p) => (p.id === productId ? { ...p, stock: p.stock + delivered - damaged } : p)),
        }
        // Damaged pieces never enter stock; they are listed for return to the supplier.
        if (damaged) {
          const entry = adjustment(next, { productId, qty: damaged, reason: 'Damaged on delivery', note: `Return to supplier, ${poName(order.number)}` })
          next = { ...next, adjustments: [entry, ...next.adjustments] }
        }
      }
      return next
    }
    case 'adjust':
      return {
        ...state,
        products: state.products.map((p) => (p.id === action.productId ? { ...p, stock: Math.max(0, p.stock - action.qty) } : p)),
        adjustments: [adjustment(state, { productId: action.productId, qty: action.qty, reason: action.reason, note: action.note }), ...state.adjustments],
      }
  }
}

export const poName = (number: number) => `PO-${String(number).padStart(4, '0')}`
export const poTotal = (lines: PoLine[]) => lines.reduce((sum, l) => sum + l.qty * l.cost, 0)
export const isLow = (p: Product) => p.stock <= p.reorderAt
export const shortDate = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

const KEY = 'counterly.inventory'

/** Inventory state, saved in this browser. */
export function useInventory() {
  const [state, dispatch] = useReducer(reducer, null, (): Inventory => {
    const saved = localStorage.getItem(KEY)
    return saved ? JSON.parse(saved) : SAMPLE
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  return [state, dispatch] as const
}
