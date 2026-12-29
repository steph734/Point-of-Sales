import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader, SearchBox } from '../cashier/ui.tsx'
import type { Supplier } from './data.ts'
import OrderDialog from './OrderDialog.tsx'
import type { PageProps } from './types.ts'
import { Field, FormDialog, Pill } from './ui.tsx'

const FIELDS: [keyof Supplier, string][] = [
  ['name', 'Supplier name'], ['contact', 'Contact'], ['phone', 'Phone'],
  ['address', 'Address'], ['terms', 'Payment terms'], ['delivery', 'Usual delivery'],
]

export default function Suppliers({ state, dispatch }: PageProps) {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState('metro')
  const [editing, setEditing] = useState<Supplier | 'new' | null>(null)
  const [ordering, setOrdering] = useState(false)

  const q = query.trim().toLowerCase()
  const suppliers = state.suppliers.filter((s) => `${s.name} ${s.contact}`.toLowerCase().includes(q))
  const selected = suppliers.find((s) => s.id === picked) ?? suppliers[0]
  const productsOf = (id: string) => state.products.filter((p) => p.supplierId === id)

  return (
    <main className="page">
      <PageHeader title="Suppliers" subtitle={`${state.suppliers.length} active suppliers`}>
        <button type="button" className="btn btn--primary head-btn" onClick={() => setEditing('new')}>Add supplier</button>
      </PageHeader>

      <div className="split split--suppliers">
        <div className="column">
          <SearchBox value={query} onChange={setQuery} placeholder="Search suppliers" />
          <section className="card panel grow table-card">
            <table className="selectable suppliers-table">
              <thead>
                <tr><th>Supplier</th><th>Contact</th><th>Terms</th><th>Delivery</th><th className="num">Products</th><th>Status</th></tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id} onClick={() => setPicked(s.id)}>
                    <td><button type="button" className="row-btn" aria-pressed={s === selected}>{s.name}</button></td>
                    <td>{s.contact}</td>
                    <td>{s.terms}</td>
                    <td>{s.delivery}</td>
                    <td className="num">{productsOf(s.id).length}</td>
                    <td><Pill tone="good">Active</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {suppliers.length === 0 && <p className="empty">No suppliers found.</p>}
          </section>
        </div>

        <section className="card side">
          {selected ? (
            <>
              <h2>{selected.name}</h2>
              <p>
                Contact: {selected.contact}<br />
                Phone: {selected.phone}<br />
                Address: {selected.address}
              </p>
              <dl className="facts">
                <div><dt>Payment terms</dt><dd>{selected.terms}</dd></div>
                <div><dt>Usual delivery</dt><dd>{selected.delivery}</dd></div>
              </dl>
              <h3>Products and cost</h3>
              <dl className="facts side-fill">
                {productsOf(selected.id).map((p) => (
                  <div key={p.id}><dt>{p.name}</dt><dd>{peso(p.cost)}</dd></div>
                ))}
              </dl>
              <button type="button" className="btn btn--primary btn--large" onClick={() => setOrdering(true)}>Create purchase order</button>
              <button type="button" className="btn btn--large" onClick={() => setEditing(selected)}>Edit supplier</button>
            </>
          ) : (
            <p className="empty">Nothing selected.</p>
          )}
        </section>
      </div>

      {editing && (
        <FormDialog
          title={editing === 'new' ? 'Add supplier' : 'Edit supplier'}
          submit="Save supplier"
          onClose={() => setEditing(null)}
          onSubmit={(data) => {
            const id = editing === 'new' ? `s${state.suppliers.length + 1}` : editing.id
            const supplier = Object.fromEntries(FIELDS.map(([key]) => [key, String(data.get(key)).trim()])) as Omit<Supplier, 'id'>
            dispatch({ type: 'saveSupplier', supplier: { ...supplier, id } })
            setPicked(id)
          }}
        >
          {FIELDS.map(([key, label]) => (
            <Field key={key} label={label}>
              <input className="input" name={key} defaultValue={editing === 'new' ? '' : editing[key]} required={key === 'name'} />
            </Field>
          ))}
        </FormDialog>
      )}

      {ordering && selected && <OrderDialog state={state} dispatch={dispatch} supplierId={selected.id} onClose={() => setOrdering(false)} />}
    </main>
  )
}
