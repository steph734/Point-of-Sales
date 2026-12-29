import { useState } from 'react'
import { CATEGORIES, searchProducts } from './data.ts'
import { ProductTile } from './icons.tsx'
import { peso } from './money.ts'
import type { PageProps } from './types.ts'
import { PageHeader, SearchBox, ShiftBadge } from './ui.tsx'

export default function PriceCheck({ shift, dispatch }: PageProps) {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState('rice')
  const [added, setAdded] = useState('')

  // Show the first 8 until the cashier types; searching covers every item.
  const matches = searchProducts(query)
  const products = query.trim() ? matches : matches.slice(0, 8)
  const selected = products.find((p) => p.id === picked) ?? products[0]

  return (
    <main className="page price">
      <PageHeader title="Price Check" subtitle="Checking a price does not change the current order">
        <ShiftBadge closed={!!shift.closed} />
      </PageHeader>

      <SearchBox value={query} onChange={(v) => { setQuery(v); setAdded('') }} placeholder="Scan barcode or type an item name" autoFocus />

      <div className="price-split">
        <ul className="card price-list">
          {products.map((p) => (
            <li key={p.id}>
              <button type="button" aria-pressed={p === selected} onClick={() => { setPicked(p.id); setAdded('') }}>
                <ProductTile category={p.category} size={44} />
                <span className="price-name"><strong>{p.name}</strong><small>{p.size}</small></span>
                <span>{peso(p.price)}</span>
              </button>
            </li>
          ))}
          {products.length === 0 && <li className="empty">No items found.</li>}
        </ul>

        <section className="card price-detail" aria-live="polite">
          {selected && (
            <>
              <ProductTile category={selected.category} size={110} />
              <h2>{selected.name}, {selected.size}</h2>
              <p>{CATEGORIES.find((c) => c.id === selected.category)!.label} · SKU {selected.sku}</p>
              <strong className="price-big">{peso(selected.price)}</strong>
              <p className="price-per">per {selected.per} · {selected.vatExempt ? 'VAT-exempt' : 'VAT included'}</p>
              <button
                type="button"
                className="btn btn--primary btn--large"
                disabled={!!shift.closed}
                onClick={() => {
                  dispatch({ type: 'add', id: selected.id, qty: 1 })
                  setAdded(`${selected.name} added to order #${shift.cart.number}.`)
                }}
              >
                Add to order
              </button>
              <p className="added" role="status">{added}</p>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
