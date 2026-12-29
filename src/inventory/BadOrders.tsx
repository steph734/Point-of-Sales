import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader } from '../cashier/ui.tsx'
import { shortDate } from './store.ts'
import type { PageProps } from './types.ts'
import { Field, FormDialog } from './ui.tsx'

const REASONS = ['Damaged', 'Expired', 'Lost', 'Count correction']

export default function BadOrders({ state, dispatch }: PageProps) {
  const [adding, setAdding] = useState(false)
  const [productId, setProductId] = useState(state.products[0].id)
  const product = (id: string) => state.products.find((p) => p.id === id)!

  return (
    <main className="page">
      <PageHeader title="Bad Orders / Adjustments" subtitle="Stock that was damaged, expired, lost or recounted">
        <button type="button" className="btn btn--primary head-btn" onClick={() => setAdding(true)}>Record adjustment</button>
      </PageHeader>

      <section className="card panel grow table-card">
        <table>
          <thead>
            <tr><th>Date</th><th>Product</th><th className="num">Qty removed</th><th>Reason</th><th>Note</th><th className="num">Value at cost</th></tr>
          </thead>
          <tbody>
            {state.adjustments.map((a) => (
              <tr key={a.id}>
                <td>{shortDate(a.date)}</td>
                <td><strong>{product(a.productId).name}</strong></td>
                <td className="num">{a.qty}</td>
                <td>{a.reason}</td>
                <td>{a.note}</td>
                <td className="num">{peso(a.qty * product(a.productId).cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {state.adjustments.length === 0 && <p className="empty">Nothing recorded yet.</p>}
      </section>

      {adding && (
        <FormDialog
          title="Record adjustment"
          submit="Remove from stock"
          onClose={() => setAdding(false)}
          onSubmit={(data) =>
            dispatch({ type: 'adjust', productId, qty: Number(data.get('qty')), reason: String(data.get('reason')), note: String(data.get('note')).trim() })
          }
        >
          <Field label="Product">
            <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
              {state.products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock} on hand)</option>)}
            </select>
          </Field>
          <Field label="Quantity"><input className="input" name="qty" type="number" min="1" max={product(productId).stock} required /></Field>
          <Field label="Reason">
            <select className="input" name="reason">{REASONS.map((r) => <option key={r}>{r}</option>)}</select>
          </Field>
          <Field label="Note"><input className="input" name="note" maxLength={80} /></Field>
        </FormDialog>
      )}
    </main>
  )
}
