import { useState } from 'react'
import { productById } from './data.ts'
import { countItems, lineTotal, peso, totals } from './money.ts'
import type { PageProps } from './types.ts'
import { Dialog, PageHeader, SearchBox, ShiftBadge, Totals } from './ui.tsx'

export default function HeldOrders({ shift, dispatch }: PageProps) {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<number | null>(null)
  const [confirming, setConfirming] = useState(false)

  const q = query.trim().toLowerCase().replace('#', '')
  const orders = shift.held.filter((o) => `${o.number} ${o.note}`.toLowerCase().includes(q))
  const selected = orders.find((o) => o.number === picked) ?? orders[0]
  const count = shift.held.length

  return (
    <main className="page held">
      <PageHeader title="Hold / Recall Orders" subtitle={`${count} ${count === 1 ? 'order' : 'orders'} waiting`}>
        <ShiftBadge closed={!!shift.closed} />
      </PageHeader>

      <div className="split">
        <div className="column">
          <SearchBox value={query} onChange={setQuery} placeholder="Search by order number or note" />
          <section className="card panel grow">
            <table className="selectable">
              <thead>
                <tr><th>Order</th><th>Note</th><th>Items</th><th>Held at</th><th className="num">Total</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.number} aria-selected={o === selected} onClick={() => setPicked(o.number)}>
                    <td><button type="button" className="row-btn">#{o.number}</button></td>
                    <td>{o.note}</td>
                    <td>{countItems(o.lines)}</td>
                    <td>{o.heldAt}</td>
                    <td className="num"><strong>{peso(totals(o.lines).total)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <p className="empty">No held orders found.</p>}
          </section>
        </div>

        <section className="card detail">
          {selected ? (
            <>
              <h2>Order #{selected.number}</h2>
              <p>{selected.note} · held at {selected.heldAt}</p>
              <ul>
                {selected.lines.map((line) => (
                  <li key={line.id}>
                    <span><strong>{line.qty}×</strong> {productById(line.id).name}</span>
                    <span>{peso(lineTotal(line))}</span>
                  </li>
                ))}
              </ul>
              <Totals lines={selected.lines} />
              <button
                type="button"
                className="btn btn--primary btn--large"
                disabled={!!shift.closed}
                onClick={() => {
                  dispatch({ type: 'recall', number: selected.number })
                  window.location.hash = '#/checkout'
                }}
              >
                Recall to checkout
              </button>
              <button type="button" className="btn btn--danger" disabled={!!shift.closed} onClick={() => setConfirming(true)}>
                Delete held order
              </button>
            </>
          ) : (
            <p className="empty">Nothing selected.</p>
          )}
        </section>
      </div>

      {confirming && selected && (
        <Dialog title="Delete held order" onClose={() => setConfirming(false)}>
          <h2>Delete order #{selected.number}?</h2>
          <p>This can't be undone.</p>
          <button type="button" className="btn btn--danger" onClick={() => { dispatch({ type: 'discard', number: selected.number }); setConfirming(false) }}>
            Delete held order
          </button>
          <button type="button" className="text-btn" onClick={() => setConfirming(false)}>Keep it</button>
        </Dialog>
      )}
    </main>
  )
}
