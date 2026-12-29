import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader, SearchBox } from '../cashier/ui.tsx'
import { isLow } from './store.ts'
import type { PageProps } from './types.ts'
import { Field, FormDialog, Pill } from './ui.tsx'

export default function Products({ state, dispatch }: PageProps) {
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)

  const q = query.trim().toLowerCase()
  const products = state.products.filter((p) => p.name.toLowerCase().includes(q) || p.barcode.includes(q))

  return (
    <main className="page">
      <PageHeader title="Products & Barcodes" subtitle={`${state.products.length} products`}>
        <div className="head-actions">
          <a className="btn head-btn" href="#/inventory/labels">Print labels</a>
          <button type="button" className="btn btn--primary head-btn" onClick={() => setAdding(true)}>Add product</button>
        </div>
      </PageHeader>

      <SearchBox value={query} onChange={setQuery} placeholder="Scan a barcode or search by name" />

      <section className="card panel grow table-card">
        <table className="products-table">
          <thead>
            <tr>
              <th>Product</th><th>Barcode</th><th>Category</th>
              <th className="num">Cost</th><th className="num">Price</th><th className="num">Stock</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.name}</strong><small>{p.size}</small></td>
                <td>{p.barcode}</td>
                <td>{p.category}</td>
                <td className="num">{peso(p.cost)}</td>
                <td className="num">{peso(p.price)}</td>
                <td className="num">{p.stock}</td>
                <td><Pill tone={isLow(p) ? 'warn' : 'good'}>{isLow(p) ? 'Low stock' : 'In stock'}</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p className="empty">No products found.</p>}
      </section>

      {adding && (
        <FormDialog
          title="Add product"
          submit="Add product"
          onClose={() => setAdding(false)}
          onSubmit={(data) => {
            const text = (name: string) => String(data.get(name)).trim()
            dispatch({
              type: 'addProduct',
              barcode: text('barcode'),
              product: {
                name: text('name'),
                size: text('size'),
                category: text('category'),
                supplierId: text('supplier'),
                cost: Number(data.get('cost')),
                price: Number(data.get('price')),
                stock: Number(data.get('stock')),
                reorderAt: Number(data.get('reorderAt')),
              },
            })
          }}
        >
          <Field label="Name"><input className="input" name="name" required pattern=".*\S.*" /></Field>
          <Field label="Size"><input className="input" name="size" placeholder="e.g. 1 kg" required /></Field>
          <Field label="Barcode"><input className="input" name="barcode" placeholder="Leave blank to generate" pattern="\d{13}" title="13 digits" /></Field>
          <Field label="Category">
            <select className="input" name="category">{state.categories.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <Field label="Supplier">
            <select className="input" name="supplier">{state.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          </Field>
          <Field label="Cost"><input className="input" name="cost" type="number" min="0" step="0.01" required /></Field>
          <Field label="Price"><input className="input" name="price" type="number" min="0" step="0.01" required /></Field>
          <Field label="Stock on hand"><input className="input" name="stock" type="number" min="0" defaultValue="0" required /></Field>
          <Field label="Reorder at"><input className="input" name="reorderAt" type="number" min="0" defaultValue="10" required /></Field>
        </FormDialog>
      )}
    </main>
  )
}
