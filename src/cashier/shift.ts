import { useEffect, useReducer } from 'react'
import { countItems, time, totals, type Line } from './money.ts'

export type Method = 'Cash' | 'E-wallet' | 'Card'
export type Sale = { number: number; time: string; items: number; method: Method; total: number }
export type HeldOrder = { number: number; note: string; heldAt: string; lines: Line[] }

export type Shift = {
  startedAt: string
  openingFloat: number
  refunds: { count: number; amount: number }
  payments: Record<Method, { orders: number; amount: number }>
  sales: Sale[]
  held: HeldOrder[]
  cart: { number: number; lines: Line[] }
  nextNumber: number
  closed: { counted: number } | null
}

const sale = (number: number, at: string, items: number, method: Method, total: number): Sale =>
  ({ number, time: at, items, method, total })

// Starting state matches the design mock.
const SAMPLE: Shift = {
  startedAt: '2:00 PM',
  openingFloat: 2000,
  refunds: { count: 1, amount: 48 },
  payments: {
    Cash: { orders: 31, amount: 11240 },
    'E-wallet': { orders: 11, amount: 4986 },
    Card: { orders: 5, amount: 2200 },
  },
  sales: [
    sale(1042, '7:48 PM', 2, 'Card', 360),
    sale(1041, '7:36 PM', 14, 'E-wallet', 842),
    sale(1039, '7:22 PM', 1, 'Cash', 285),
    sale(1038, '6:58 PM', 9, 'Cash', 516),
    sale(1036, '6:41 PM', 4, 'Cash', 198),
  ],
  held: [
    { number: 1040, note: 'Went back for an item', heldAt: '7:29 PM', lines: [{ id: 'water', qty: 6 }, { id: 'noodles', qty: 10 }, { id: 'beef', qty: 3 }] },
    { number: 1037, note: 'Customer in blue cap', heldAt: '7:05 PM', lines: [{ id: 'soda', qty: 2 }, { id: 'bananas', qty: 1 }] },
    { number: 1033, note: 'Phone order, Sam', heldAt: '6:20 PM', lines: [{ id: 'rice', qty: 2 }, { id: 'powder', qty: 2 }, { id: 'sugar', qty: 2 }, { id: 'oil', qty: 1 }, { id: 'beef', qty: 5 }] },
  ],
  cart: { number: 1043, lines: [{ id: 'rice', qty: 1 }, { id: 'sardines', qty: 4 }, { id: 'eggs', qty: 1 }, { id: 'oil', qty: 1 }] },
  nextNumber: 1044,
  closed: null,
}

export type Action =
  | { type: 'add'; id: string; qty: number }
  | { type: 'clear' }
  | { type: 'hold'; note: string }
  | { type: 'recall'; number: number }
  | { type: 'discard'; number: number }
  | { type: 'charge'; method: Method }
  | { type: 'close'; counted: number }

function holdCart(shift: Shift, note: string): HeldOrder[] {
  return [{ ...shift.cart, note: note || 'No note', heldAt: time(new Date()) }, ...shift.held]
}

const emptyCart = (shift: Shift) => ({
  cart: { number: shift.nextNumber, lines: [] },
  nextNumber: shift.nextNumber + 1,
})

function reducer(shift: Shift, action: Action): Shift {
  if (shift.closed) return shift

  switch (action.type) {
    case 'add': {
      const { lines } = shift.cart
      const next = lines.some((l) => l.id === action.id)
        ? lines.map((l) => (l.id === action.id ? { ...l, qty: l.qty + action.qty } : l))
        : [...lines, { id: action.id, qty: action.qty }]
      return { ...shift, cart: { ...shift.cart, lines: next.filter((l) => l.qty > 0) } }
    }
    case 'clear':
      return { ...shift, cart: { ...shift.cart, lines: [] } }
    case 'hold':
      if (!shift.cart.lines.length) return shift
      return { ...shift, held: holdCart(shift, action.note), ...emptyCart(shift) }
    case 'recall': {
      const order = shift.held.find((o) => o.number === action.number)
      if (!order) return shift
      // Anything already in the cart is held too, so recalling never loses items.
      const held = shift.cart.lines.length ? holdCart(shift, 'Set aside for a recall') : shift.held
      return {
        ...shift,
        held: held.filter((o) => o.number !== order.number),
        cart: { number: order.number, lines: order.lines },
      }
    }
    case 'discard':
      return { ...shift, held: shift.held.filter((o) => o.number !== action.number) }
    case 'charge': {
      const { lines, number } = shift.cart
      if (!lines.length) return shift
      const { total } = totals(lines)
      const paid = shift.payments[action.method]
      return {
        ...shift,
        payments: { ...shift.payments, [action.method]: { orders: paid.orders + 1, amount: paid.amount + total } },
        sales: [sale(number, time(new Date()), countItems(lines), action.method, total), ...shift.sales],
        ...emptyCart(shift),
      }
    }
    case 'close':
      return { ...shift, closed: { counted: action.counted } }
  }
}

export function summarize(shift: Shift) {
  const methods = Object.values(shift.payments)
  const sales = methods.reduce((sum, m) => sum + m.amount, 0)
  const orders = methods.reduce((sum, m) => sum + m.orders, 0)
  return {
    sales,
    orders,
    average: orders ? sales / orders : 0,
    drawer: shift.openingFloat + shift.payments.Cash.amount - shift.refunds.amount,
  }
}

export const shiftKey = (userId: number | string) => `counterly.shift.${userId}`

/** Shift state, saved in the browser so it survives refreshes and logging out. */
export function useShift(userId: number | string) {
  const key = shiftKey(userId)
  const [shift, dispatch] = useReducer(reducer, key, (k): Shift => {
    const saved = localStorage.getItem(k)
    return saved ? JSON.parse(saved) : SAMPLE
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(shift))
  }, [key, shift])

  return [shift, dispatch] as const
}
