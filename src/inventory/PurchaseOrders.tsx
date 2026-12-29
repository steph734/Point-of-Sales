import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader } from '../cashier/ui.tsx'
import OrderDialog from './OrderDialog.tsx'
import { poName, poTotal, shortDate } from './store.ts'
import type { PageProps } from './types.ts'
import { Pill, PO_TONE } from './ui.tsx'

export default function PurchaseOrders({ state, dispatch }: PageProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const [ordering, setOrdering] = useState(false)

  const selected =
    state.orders.find((o) => o.number === picked) ??
    state.orders.find((o) => o.status === 'Receiving') ??
    state.orders[0]
  const supplier = (id: string) => state.suppliers.find((s) => s.id === id)
  const terms = supplier(selected.supplierId)?.terms ?? ''

  return (
    <main className="page">
      <PageHeader title="Purchase Orders" subtitle="Order stock from your suppliers">
        <button type="button" className="btn btn--primary head-btn" onClick={() => setOrdering(true)}>New purchase order</button>
      </PageHeader>

      <div className="split split--orders">
        <section className="card panel table-card">
          <table className="selectable orders-table">
            <thead>
              <tr><th>PO</th><th>Supplier</th><th>Date</th><th className="num">Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {state.orders.map((o) => (
                <tr key={o.number} onClick={() => setPicked(o.number)}>
                  <td><button type="button" className="row-btn" aria-pressed={o === selected}>{poName(o.number)}</button></td>
                  <td>{supplier(o.supplierId)?.name}</td>
                  <td>{shortDate(o.date)}</td>
                  <td className="num">{peso(poTotal(o.lines))}</td>
                  <td><Pill tone={PO_TONE[o.status]}>{o.status}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card side printable">
          <h2>{poName(selected.number)}</h2>
          <p>
            {supplier(selected.supplierId)?.name} · ordered {shortDate(selected.date)} · {terms === 'Cash' ? 'cash' : `${terms} to pay`}
          </p>
          <div className="side-fill">
            <table>
              <thead>
                <tr><th>Item</th><th className="num">Qty</th><th className="num">Cost</th><th className="num">Amount</th></tr>
              </thead>
              <tbody>
                {selected.lines.map((l) => (
                  <tr key={l.productId}>
                    <td>{state.products.find((p) => p.id === l.productId)?.name}</td>
                    <td className="num">{l.qty}</td>
                    <td className="num">{peso(l.cost)}</td>
                    <td className="num">{peso(l.qty * l.cost)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td colSpan={3}>Total</td><td className="num">{peso(poTotal(selected.lines))}</td></tr>
              </tfoot>
            </table>
          </div>
          {selected.status === 'Draft' && (
            <button type="button" className="btn btn--primary btn--large" onClick={() => dispatch({ type: 'sendOrder', number: selected.number })}>
              Mark as sent
            </button>
          )}
          {(selected.status === 'Sent' || selected.status === 'Receiving') && (
            <a className="btn btn--primary btn--large" href={`#/inventory/receiving/${selected.number}`} onClick={(e) => {
              e.preventDefault()
              sessionStorage.setItem('counterly.receiving', String(selected.number))
              window.location.hash = '#/inventory/receiving'
            }}>
              Receive this delivery
            </a>
          )}
          <button type="button" className="btn btn--large" onClick={() => window.print()}>Print purchase order</button>
        </section>
      </div>

      {ordering && <OrderDialog state={state} dispatch={dispatch} onClose={() => { setOrdering(false); setPicked(null) }} />}
    </main>
  )
}
