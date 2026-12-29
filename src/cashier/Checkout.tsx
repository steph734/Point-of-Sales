import { useState, type FormEvent } from 'react'
import { CATEGORIES, productById, searchProducts, type CategoryId } from './data.ts'
import { Icon, ProductTile } from './icons.tsx'
import { lineTotal, peso, totals } from './money.ts'
import type { Method } from './shift.ts'
import type { PageProps } from './types.ts'
import { Dialog, PageHeader, SearchBox, ShiftBadge, Totals } from './ui.tsx'

const METHODS: Method[] = ['Cash', 'E-wallet', 'Card']

export default function Checkout({ shift, dispatch, cashier }: PageProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | 'all'>('all')
  const [dialog, setDialog] = useState<'pay' | 'hold' | null>(null)

  const { lines, number } = shift.cart
  const closed = !!shift.closed
  const { total } = totals(lines)
  const products = searchProducts(query).filter((p) => category === 'all' || p.category === category)
  const add = (id: string, qty = 1) => dispatch({ type: 'add', id, qty })

  // A barcode scanner types the code and presses Enter.
  function addFirstMatch() {
    if (!query.trim() || !products[0]) return
    add(products[0].id)
    setQuery('')
  }

  function hold(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    dispatch({ type: 'hold', note: String(new FormData(event.currentTarget).get('note')).trim() })
    setDialog(null)
  }

  return (
    <>
      <main className="page checkout">
        <PageHeader title="Checkout" subtitle={`${cashier.branch} · ${cashier.name}`}>
          <ShiftBadge closed={closed} />
        </PageHeader>

        <SearchBox value={query} onChange={setQuery} onEnter={addFirstMatch} placeholder="Scan barcode or search item" />

        <div className="chips" role="group" aria-label="Category">
          {[{ id: 'all' as const, label: 'All' }, ...CATEGORIES].map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        <div className="products">
          {products.map((p) => {
            const qty = lines.find((l) => l.id === p.id)?.qty
            return (
              <button key={p.id} type="button" className={qty ? 'product product--picked' : 'product'} disabled={closed} onClick={() => add(p.id)}>
                <ProductTile category={p.category} size={58} />
                {qty && <span className="qty-badge">×{qty}</span>}
                <span className="product-text">
                  <strong>{p.name}</strong>
                  {peso(p.price)} · {p.size}
                </span>
              </button>
            )
          })}
          {products.length === 0 && <p className="empty">No items found.</p>}
        </div>
      </main>

      <aside className="order" aria-label="Current order">
        <div className="order-head">
          <h2>Order #{number}</h2>
          <button type="button" className="text-btn text-btn--danger" disabled={!lines.length || closed} onClick={() => dispatch({ type: 'clear' })}>
            Clear
          </button>
        </div>

        <ul className="order-lines">
          {lines.map((line) => {
            const p = productById(line.id)
            return (
              <li key={line.id}>
                <div className="order-name">
                  <strong>{p.name}</strong>
                  <small>{peso(p.price)} · {p.size}</small>
                </div>
                <button type="button" className="step" aria-label={`Remove one ${p.name}`} disabled={closed} onClick={() => add(line.id, -1)}>−</button>
                <span className="order-qty">{line.qty}</span>
                <button type="button" className="step" aria-label={`Add one ${p.name}`} disabled={closed} onClick={() => add(line.id)}>+</button>
                <strong className="order-amount">{peso(lineTotal(line))}</strong>
              </li>
            )
          })}
          {lines.length === 0 && <li className="empty">Scan or tap an item to start.</li>}
        </ul>

        <Totals lines={lines} />
        <button type="button" className="btn" disabled={!lines.length || closed} onClick={() => setDialog('hold')}>
          <Icon name="pause" /> Hold order
        </button>
        <button type="button" className="btn btn--primary btn--charge" disabled={!lines.length || closed} onClick={() => setDialog('pay')}>
          Charge {peso(total)}
        </button>
      </aside>

      {dialog === 'pay' && (
        <Dialog title="Payment method" onClose={() => setDialog(null)}>
          <h2>Charge {peso(total)}</h2>
          <p>How is the customer paying?</p>
          {METHODS.map((method) => (
            <button key={method} type="button" className="btn" onClick={() => { dispatch({ type: 'charge', method }); setDialog(null) }}>
              {method}
            </button>
          ))}
          <button type="button" className="text-btn" onClick={() => setDialog(null)}>Cancel</button>
        </Dialog>
      )}

      {dialog === 'hold' && (
        <Dialog title="Hold order" onClose={() => setDialog(null)}>
          <h2>Hold order #{number}</h2>
          <p>Add a note so you can find it again.</p>
          <form onSubmit={hold}>
            <input className="input" name="note" placeholder="e.g. Customer in blue cap" aria-label="Note" maxLength={60} autoFocus />
            <button type="submit" className="btn btn--primary">Hold order</button>
          </form>
          <button type="button" className="text-btn" onClick={() => setDialog(null)}>Cancel</button>
        </Dialog>
      )}
    </>
  )
}
