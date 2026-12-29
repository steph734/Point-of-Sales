import { Icon } from './icons.tsx'
import { countItems, peso, totals } from './money.ts'
import { summarize } from './shift.ts'
import type { PageProps } from './types.ts'
import { PageHeader, ShiftBadge, Stat } from './ui.tsx'

export default function Dashboard({ shift, dispatch, cashier }: PageProps) {
  const summary = summarize(shift)

  function recall(number: number) {
    dispatch({ type: 'recall', number })
    window.location.hash = '#/checkout'
  }

  return (
    <main className="page dashboard">
      <PageHeader title={`Hi, ${cashier.name.split(' ')[0]}`} subtitle={`Shift started at ${shift.startedAt} · ${cashier.branch}`}>
        <ShiftBadge closed={!!shift.closed} />
      </PageHeader>

      <div className="quick">
        <a className="hero" href="#/checkout">
          <span>
            <strong>Start new sale</strong>
            Open checkout and scan or tap items
          </span>
          <span className="hero-arrow" aria-hidden="true">→</span>
        </a>
        <a className="card action" href="#/held">
          <span className="action-icon"><Icon name="pause" size={22} /></span>
          <strong>Recall order</strong>
          {shift.held.length} {shift.held.length === 1 ? 'order' : 'orders'} waiting
        </a>
        <a className="card action" href="#/price">
          <span className="action-icon"><Icon name="tag" size={22} /></span>
          <strong>Price check</strong>
          Scan or search
        </a>
      </div>

      <div className="stats">
        <Stat label="Sales this shift" value={peso(summary.sales)} />
        <Stat label="Orders" value={String(summary.orders)} />
        <Stat label="Cash in drawer" value={peso(summary.drawer)} />
      </div>

      <div className="split">
        <section className="card panel">
          <h2>Recent sales</h2>
          <table>
            <thead>
              <tr><th>Order</th><th>Time</th><th>Items</th><th>Payment</th><th className="num">Total</th></tr>
            </thead>
            <tbody>
              {shift.sales.slice(0, 5).map((s) => (
                <tr key={s.number}>
                  <td><strong>#{s.number}</strong></td>
                  <td>{s.time}</td>
                  <td>{s.items}</td>
                  <td>{s.method}</td>
                  <td className="num">{peso(s.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card panel">
          <h2>Held orders</h2>
          {shift.held.length === 0 && <p className="empty">No held orders.</p>}
          <ul className="held-list">
            {shift.held.map((o) => (
              <li key={o.number}>
                <div>
                  <p><strong>#{o.number}</strong> · {o.note}</p>
                  <small>{countItems(o.lines)} items · {peso(totals(o.lines).total)}</small>
                </div>
                <button type="button" className="btn btn--small" disabled={!!shift.closed} onClick={() => recall(o.number)}>
                  Recall
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
