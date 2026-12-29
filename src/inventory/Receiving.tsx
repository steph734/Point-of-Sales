import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader, SearchBox } from '../cashier/ui.tsx'
import type { Count, PurchaseOrder } from './data.ts'
import { poName, poTotal } from './store.ts'
import type { PageProps } from './types.ts'
import { Pill } from './ui.tsx'

/** The order being received: the one picked on Purchase Orders, else the oldest one waiting. */
export function activeDelivery(orders: PurchaseOrder[]) {
  const waiting = orders.filter((o) => o.status === 'Receiving' || o.status === 'Sent')
  const picked = Number(sessionStorage.getItem('counterly.receiving'))
  return (
    waiting.find((o) => o.number === picked) ??
    waiting.find((o) => o.status === 'Receiving') ??
    waiting.sort((a, b) => a.number - b.number)[0]
  )
}

export default function Receiving(props: PageProps) {
  const [message, setMessage] = useState('')
  const order = activeDelivery(props.state.orders)

  if (!order) {
    return (
      <main className="page">
        <PageHeader title="Stock Receiving" subtitle="No deliveries are waiting">{null}</PageHeader>
        {message && <p className="note" role="status">{message}</p>}
        <p className="empty">Send a purchase order first, then receive it here.</p>
      </main>
    )
  }

  // keyed so counts reset when a different order comes up
  return <Delivery key={order.number} {...props} order={order} message={message} onMessage={setMessage} />
}

function Delivery({ state, dispatch, order, message, onMessage }: PageProps & {
  order: PurchaseOrder
  message: string
  onMessage: (text: string) => void
}) {
  const [query, setQuery] = useState('')
  const [counts, setCounts] = useState<Record<string, Count>>(() =>
    Object.fromEntries(order.lines.map((l) => [l.productId, order.counts?.[l.productId] ?? { delivered: 0, damaged: 0 }])),
  )

  const product = (id: string) => state.products.find((p) => p.id === id)!
  const good = (id: string) => counts[id].delivered - counts[id].damaged
  const goodValue = order.lines.reduce((sum, l) => sum + good(l.productId) * l.cost, 0)

  function setCount(id: string, key: keyof Count, value: number) {
    const next = { ...counts[id], [key]: Math.max(0, Math.floor(value) || 0) }
    next.damaged = Math.min(next.damaged, next.delivered)
    setCounts({ ...counts, [id]: next })
    onMessage('')
  }

  // A scanner types the barcode and presses Enter: count one more of that item.
  function scan() {
    const q = query.trim().toLowerCase()
    if (!q) return
    const line = order.lines.find((l) => {
      const p = product(l.productId)
      return p.barcode === q || p.name.toLowerCase().includes(q)
    })
    if (!line) return onMessage(`"${query}" is not on this order.`)
    setCount(line.productId, 'delivered', counts[line.productId].delivered + 1)
    setQuery('')
  }

  return (
    <main className="page">
      <PageHeader
        title="Stock Receiving"
        subtitle={`${poName(order.number)} · ${state.suppliers.find((s) => s.id === order.supplierId)?.name} · count what actually arrived`}
      >{null}</PageHeader>

      <SearchBox value={query} onChange={setQuery} onEnter={scan} placeholder="Scan an item to count it" />

      <section className="card panel table-card receive-card">
        <table className="receive-table">
          <thead>
            <tr><th>Item</th><th className="num">Ordered</th><th>Delivered</th><th>Damaged</th><th className="num">Good</th><th>Check</th></tr>
          </thead>
          <tbody>
            {order.lines.map((l) => {
              const id = l.productId
              const { delivered, damaged } = counts[id]
              const difference = delivered - l.qty
              return (
                <tr key={id}>
                  <td><strong>{product(id).name}</strong></td>
                  <td className="num">{l.qty}</td>
                  {(['delivered', 'damaged'] as const).map((key) => (
                    <td key={key}>
                      <input
                        className="input count"
                        type="number"
                        min="0"
                        aria-label={`${product(id).name} ${key}`}
                        value={counts[id][key]}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => setCount(id, key, Number(e.target.value))}
                      />
                    </td>
                  ))}
                  <td className="num">{good(id)}</td>
                  <td>
                    {damaged > 0 && <Pill tone="bad">{damaged} damaged</Pill>}{' '}
                    {difference !== 0 && <Pill tone="warn">{Math.abs(difference)} {difference < 0 ? 'short' : 'over'}</Pill>}
                    {!damaged && !difference && <Pill tone="good">Complete</Pill>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      <section className="card summary">
        <div><p>Ordered</p><strong>{peso(poTotal(order.lines))}</strong></div>
        <div><p>Good stock received</p><strong>{peso(goodValue)}</strong></div>
        <button type="button" className="btn head-btn" onClick={() => { dispatch({ type: 'saveCounts', number: order.number, counts }); onMessage('Draft saved.') }}>
          Save draft
        </button>
        <button
          type="button"
          className="btn btn--primary head-btn"
          disabled={order.lines.every((l) => counts[l.productId].delivered === 0)}
          onClick={() => {
            dispatch({ type: 'post', number: order.number, counts })
            sessionStorage.removeItem('counterly.receiving')
            onMessage(`${poName(order.number)} posted to stock.`)
          }}
        >
          Post to stock
        </button>
      </section>

      <p className="note">Stock changes only after you post. Damaged pieces go to Bad Orders for return to the supplier.</p>
      <p className="note note--status" role="status">{message}</p>
    </main>
  )
}
