import { useState } from 'react'
import { peso } from '../cashier/money.ts'
import { PageHeader } from '../cashier/ui.tsx'
import { isLow } from './store.ts'
import type { PageProps } from './types.ts'
import { Field, FormDialog } from './ui.tsx'

export default function Categories({ state, dispatch }: PageProps) {
  const [adding, setAdding] = useState(false)

  return (
    <main className="page">
      <PageHeader title="Categories" subtitle={`${state.categories.length} categories`}>
        <button type="button" className="btn btn--primary head-btn" onClick={() => setAdding(true)}>Add category</button>
      </PageHeader>

      <section className="card panel grow table-card">
        <table>
          <thead>
            <tr><th>Category</th><th className="num">Products</th><th className="num">Low stock</th><th className="num">Stock value at cost</th></tr>
          </thead>
          <tbody>
            {state.categories.map((category) => {
              const products = state.products.filter((p) => p.category === category)
              return (
                <tr key={category}>
                  <td><strong>{category}</strong></td>
                  <td className="num">{products.length}</td>
                  <td className="num">{products.filter(isLow).length}</td>
                  <td className="num">{peso(products.reduce((sum, p) => sum + p.stock * p.cost, 0))}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      {adding && (
        <FormDialog title="Add category" submit="Add category" onClose={() => setAdding(false)} onSubmit={(data) => dispatch({ type: 'addCategory', name: String(data.get('name')).trim() })}>
          <Field label="Name"><input className="input" name="name" required pattern=".*\S.*" /></Field>
        </FormDialog>
      )}
    </main>
  )
}
