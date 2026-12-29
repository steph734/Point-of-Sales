import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { poTotal, type Inventory } from './store.ts'
import type { PageProps } from './types.ts'
import { Field, FormDialog } from './ui.tsx'

// Suggests enough to bring a low item back to twice its reorder level.
function suggested(state: Inventory, supplierId: string) {
  return Object.fromEntries(
    state.products
      .filter((p) => p.supplierId === supplierId)
      .map((p) => [p.id, p.stock <= p.reorderAt ? p.reorderAt * 2 - p.stock : 0]),
  )
}

export default function OrderDialog({ state, dispatch, supplierId, onClose }: Omit<PageProps, 'branch'> & {
  supplierId?: string
  onClose: () => void
}) {
  const [supplier, setSupplier] = useState(supplierId ?? state.suppliers[0].id)
  const [qty, setQty] = useState<Record<string, number>>(() => suggested(state, supplier))

  const products = state.products.filter((p) => p.supplierId === supplier)
  const lines = products.filter((p) => qty[p.id] > 0).map((p) => ({ productId: p.id, qty: qty[p.id], cost: p.cost }))

  return (
    <FormDialog
      title="New purchase order"
      submit={`Save draft · ${peso(poTotal(lines))}`}
      onClose={onClose}
      onSubmit={() => {
        if (!lines.length) return
        dispatch({ type: 'createOrder', supplierId: supplier, lines })
        window.location.hash = '#/inventory/purchase-orders'
      }}
    >
      <Field label="Supplier">
        <select
          className="input"
          value={supplier}
          onChange={(e) => {
            setSupplier(e.target.value)
            setQty(suggested(state, e.target.value))
          }}
        >
          {state.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      {products.map((p, i) => (
        <Field key={p.id} label={`${p.name} · ${peso(p.cost)}`}>
          <input
            className="input"
            type="number"
            min="0"
            // at least one item must be ordered
            required={i === 0 && !lines.length}
            value={qty[p.id] || ''}
            placeholder="0"
            onChange={(e) => setQty({ ...qty, [p.id]: Math.max(0, Math.floor(Number(e.target.value))) })}
          />
        </Field>
      ))}
      {products.length === 0 && <p>This supplier has no products yet.</p>}
    </FormDialog>
  )
}
