import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader, Stat } from '../cashier/ui.tsx'
import OrderDialog from './OrderDialog.tsx'
import { isLow, poName, poTotal } from './store.ts'
import type { PageProps } from './types.ts'
import { Pill, PO_TONE } from './ui.tsx'

export default function Dashboard({ state, dispatch, branch }: PageProps) {
  const [ordering, setOrdering] = useState(false)
  const low = state.products.filter(isLow)
  const open = state.orders.filter((o) => o.status !== 'Received').sort((a, b) => a.number - b.number)
  const value = state.products.reduce((sum, p) => sum + p.stock * p.cost, 0)
  const now = new Date()
  const date = `${now.toLocaleDateString('en-GB', { weekday: 'long' })} ${now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`
  const supplier = (id: string) => state.suppliers.find((s) => s.id === id)?.name

  return (
    <main className="page">
      <PageHeader title="Inventory Dashboard" subtitle={`${branch} · ${date}`}>
        <button type="button" className="btn btn--primary head-btn" onClick={() => setOrdering(true)}>New purchase order</button>
      </PageHeader>

      <div className="stats">
        <Stat label="Stock value at cost" value={peso(value)} />
        <Stat label="Products" value={String(state.products.length)} />
        <Stat label="Low stock" value={String(low.length)} />
        <Stat label="Open purchase orders" value={String(open.length)} />
      </div>

      <div className="split split--dash">
        <section className="card panel">
          <h2>Needs reordering</h2>
          <table>
            <thead>
              <tr><th>Product</th><th className="num">On hand</th><th className="num">Reorder at</th><th>Supplier</th></tr>
            </thead>
            <tbody>
              {low.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td className="num">{p.stock}</td>
                  <td className="num">{p.reorderAt}</td>
                  <td>{supplier(p.supplierId)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {low.length === 0 && <p className="empty">Nothing is running low.</p>}
        </section>

        <section className="card panel">
          <h2>Purchase orders</h2>
          <ul className="po-list">
            {open.map((o) => (
              <li key={o.number}>
                <a href="#/inventory/purchase-orders">
                  <strong>{poName(o.number)}</strong>
                  <small>{supplier(o.supplierId)} · {peso(poTotal(o.lines))}</small>
                </a>
                <Pill tone={PO_TONE[o.status]}>{o.status}</Pill>
              </li>
            ))}
          </ul>
          {open.length === 0 && <p className="empty">No open orders.</p>}
        </section>
      </div>

      {ordering && <OrderDialog state={state} dispatch={dispatch} onClose={() => setOrdering(false)} />}
    </main>
  )
}
