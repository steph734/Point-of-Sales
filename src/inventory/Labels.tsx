import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader } from '../cashier/ui.tsx'
import Barcode from './Barcode.tsx'
import type { PageProps } from './types.ts'
import { Field, FormDialog } from './ui.tsx'

export default function Labels({ state }: PageProps) {
  // product id → number of labels
  const [copies, setCopies] = useState<Record<string, number>>(() =>
    Object.fromEntries(state.products.slice(0, 9).map((p) => [p.id, 1])),
  )
  const [showPrice, setShowPrice] = useState(true)
  const [choosing, setChoosing] = useState(false)

  const chosen = state.products.filter((p) => copies[p.id] > 0)
  const labels = chosen.flatMap((p) => Array.from({ length: copies[p.id] }, (_, i) => ({ ...p, key: `${p.id}-${i}` })))
  const count = `${labels.length} ${labels.length === 1 ? 'label' : 'labels'}`

  return (
    <main className="page">
      <PageHeader title="Barcode Labels" subtitle="Shelf and item labels with price and barcode">{null}</PageHeader>

      <div className="split split--labels">
        <section className="card side">
          <h2>Label setup</h2>
          <ul className="label-list side-fill">
            {chosen.map((p) => (
              <li key={p.id}><strong>{p.name}</strong><span>{copies[p.id]} {copies[p.id] === 1 ? 'label' : 'labels'}</span></li>
            ))}
          </ul>
          <dl className="facts label-facts">
            <div><dt>Label size</dt><dd>50 × 30 mm</dd></div>
            <div>
              <dt>Show price</dt>
              <dd><button type="button" className="plain-btn" aria-pressed={showPrice} onClick={() => setShowPrice(!showPrice)}>{showPrice ? 'Yes' : 'No'}</button></dd>
            </div>
          </dl>
          <button type="button" className="btn btn--primary btn--large" disabled={!labels.length} onClick={() => window.print()}>Print {count}</button>
          <button type="button" className="btn btn--large" onClick={() => setChoosing(true)}>Choose products</button>
        </section>

        <section className="card preview printable">
          <h2>Print preview</h2>
          <div className="label-grid">
            {labels.map((p) => (
              <div key={p.key} className="label">
                <strong>{p.name}, {p.size}</strong>
                {showPrice && <b>{peso(p.price)}</b>}
                <Barcode code={p.barcode} />
                <span>{p.barcode}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {choosing && (
        <FormDialog
          title="Choose products"
          submit="Update labels"
          onClose={() => setChoosing(false)}
          onSubmit={(data) => setCopies(Object.fromEntries(state.products.map((p) => [p.id, Number(data.get(p.id))])))}
        >
          {state.products.map((p) => (
            <Field key={p.id} label={p.name}>
              <input className="input" name={p.id} type="number" min="0" max="100" defaultValue={copies[p.id] ?? 0} />
            </Field>
          ))}
        </FormDialog>
      )}
    </main>
  )
}
