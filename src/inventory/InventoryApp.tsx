import { useEffect, useState, type CSSProperties } from 'react'
import type { User } from '../auth/api.ts'
import { clearUser } from '../auth/session.ts'
import { useBranchName } from '../auth/useBranchName.ts'
import { useFitToHeight } from '../auth/useFitToHeight.ts'
import Sidebar, { type NavLink } from '../cashier/Sidebar.tsx'
import BadOrders from './BadOrders.tsx'
import Categories from './Categories.tsx'
import Dashboard from './Dashboard.tsx'
import Labels from './Labels.tsx'
import LogoutDialog from './LogoutDialog.tsx'
import Products from './Products.tsx'
import PurchaseOrders from './PurchaseOrders.tsx'
import Receiving from './Receiving.tsx'
import { poName, useInventory } from './store.ts'
import Suppliers from './Suppliers.tsx'
import '../cashier/cashier.css'
import './inventory.css'

const PAGES = {
  inventory: Dashboard,
  'inventory/products': Products,
  'inventory/categories': Categories,
  'inventory/suppliers': Suppliers,
  'inventory/purchase-orders': PurchaseOrders,
  'inventory/receiving': Receiving,
  'inventory/bad-orders': BadOrders,
  'inventory/labels': Labels,
}

export type InventoryPage = keyof typeof PAGES

const link = (page: InventoryPage, icon: NavLink['icon'], label: string, short: string): NavLink =>
  ({ page, href: `#/${page}`, icon, label, short })

const LINKS = [
  link('inventory', 'grid', 'Inventory Dashboard', 'Home'),
  link('inventory/products', 'box', 'Products & Barcodes', 'Products'),
  link('inventory/categories', 'categories', 'Categories', 'Category'),
  link('inventory/suppliers', 'truck', 'Suppliers', 'Suppliers'),
  link('inventory/purchase-orders', 'doc', 'Purchase Orders', 'Orders'),
  link('inventory/receiving', 'download', 'Stock Receiving', 'Receive'),
  link('inventory/bad-orders', 'warning', 'Bad Orders / Adjustments', 'Bad orders'),
  link('inventory/labels', 'barcode', 'Barcode Labels', 'Labels'),
]

const COMPACT_KEY = 'counterly.sidebarCompact'

export default function InventoryApp({ page, user }: { page: InventoryPage; user: User }) {
  const [state, dispatch] = useInventory()
  const branch = useBranchName(user.branchId)
  const zoom = useFitToHeight()
  const [leaving, setLeaving] = useState(false)
  const [compact, setCompact] = useState(() => localStorage.getItem(COMPACT_KEY) === 'true')

  useEffect(() => {
    localStorage.setItem(COMPACT_KEY, String(compact))
  }, [compact])

  const unposted = state.orders.find((o) => o.status === 'Receiving')
  const Current = PAGES[page]

  return (
    <div className={`cashier inventory${compact ? ' cashier--compact' : ''}`} style={{ '--zoom': zoom } as CSSProperties}>
      <Sidebar
        links={LINKS}
        label="Inventory"
        page={page}
        name={user.fullName}
        detail="Inventory Manager"
        compact={compact}
        onToggle={() => setCompact((c) => !c)}
        onLogout={() => setLeaving(true)}
      />
      <Current key={page} state={state} dispatch={dispatch} branch={branch} />
      {leaving && (
        <LogoutDialog
          unposted={unposted && poName(unposted.number)}
          onStay={() => setLeaving(false)}
          onFinish={() => {
            setLeaving(false)
            sessionStorage.setItem('counterly.receiving', String(unposted!.number))
            window.location.hash = '#/inventory/receiving'
          }}
          onLogout={() => {
            clearUser()
            window.location.hash = '#/signin'
          }}
        />
      )}
    </div>
  )
}
