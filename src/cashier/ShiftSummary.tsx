import type { FormEvent } from 'react'
import { Icon } from './icons.tsx'
import { peso } from './money.ts'
import { summarize, type Method } from './shift.ts'
import type { PageProps } from './types.ts'
import { PageHeader, Stat } from './ui.tsx'

const LABELS: Record<Method, string> = { Cash: 'Cash', 'E-wallet': 'E-wallet (GCash, Maya)', Card: 'Card' }

export default function ShiftSummary({ shift, dispatch, cashier }: PageProps) {
  const summary = summarize(shift)
  const difference = shift.closed ? shift.closed.counted - summary.drawer : 0

  function endShift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    dispatch({ type: 'close', counted: Number(new FormData(event.currentTarget).get('counted')) })
  }

  return (
    <main className="page shift">
      <PageHeader title="Shift Summary" subtitle={`${cashier.name} · ${cashier.branch} · Started today at ${shift.startedAt}`}>
        <button type="button" className="btn btn--print" onClick={() => window.print()}>
          <Icon name="print" /> Print summary
        </button>
      </PageHeader>

      <div className="stats">
        <Stat label="Total sales" value={peso(summary.sales)} />
        <Stat label="Orders" value={String(summary.orders)} />
        <Stat label="Average sale" value={peso(summary.average)} />
        <Stat label={`Refunds (${shift.refunds.count})`} value={peso(shift.refunds.amount)} />
      </div>

      <div className="halves">
        <section className="card panel">
          <h2>Payments</h2>
          <table>
            <thead>
              <tr><th>Method</th><th className="num">Orders</th><th className="num">Amount</th></tr>
            </thead>
            <tbody>
              {(Object.keys(LABELS) as Method[]).map((m) => (
                <tr key={m}>
                  <td>{LABELS[m]}</td>
                  <td className="num">{shift.payments[m].orders}</td>
                  <td className="num">{peso(shift.payments[m].amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td>Total</td><td className="num">{summary.orders}</td><td className="num">{peso(summary.sales)}</td></tr>
            </tfoot>
          </table>
        </section>

        <section className="card panel">
          <h2>Cash drawer</h2>
          <table>
            <thead>
              <tr><th>Item</th><th className="num">Amount</th></tr>
            </thead>
            <tbody>
              <tr><td>Opening float</td><td className="num">{peso(shift.openingFloat)}</td></tr>
              <tr><td>Cash sales</td><td className="num">{peso(shift.payments.Cash.amount)}</td></tr>
              <tr><td>Cash refunds</td><td className="num">{peso(-shift.refunds.amount)}</td></tr>
            </tbody>
            <tfoot>
              <tr><td>Expected in drawer</td><td className="num">{peso(summary.drawer)}</td></tr>
            </tfoot>
          </table>

          {shift.closed ? (
            <p className="closed-note" role="status">
              Shift ended. You counted {peso(shift.closed.counted)}:{' '}
              {Math.abs(difference) < 0.005
                ? 'the drawer matches.'
                : `${peso(Math.abs(difference))} ${difference > 0 ? 'over' : 'short'}.`}
            </p>
          ) : (
            <form onSubmit={endShift}>
              <label htmlFor="counted">Counted cash</label>
              <input className="input" id="counted" name="counted" type="number" min="0" step="0.01" placeholder="Enter the amount you counted" required />
              <button type="submit" className="btn btn--primary btn--large">End shift</button>
            </form>
          )}
        </section>
      </div>
    </main>
  )
}
