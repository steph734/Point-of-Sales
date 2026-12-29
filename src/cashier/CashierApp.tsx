import { useEffect, useState, type CSSProperties } from 'react'
import type { User } from '../auth/api.ts'
import { clearUser } from '../auth/session.ts'
import { useBranchName } from '../auth/useBranchName.ts'
import { useFitToHeight } from '../auth/useFitToHeight.ts'
import Checkout from './Checkout.tsx'
import Dashboard from './Dashboard.tsx'
import HeldOrders from './HeldOrders.tsx'
import LogoutDialog from './LogoutDialog.tsx'
import PriceCheck from './PriceCheck.tsx'
import { shiftKey, useShift } from './shift.ts'
import ShiftSummary from './ShiftSummary.tsx'
import Sidebar, { CASHIER_LINKS, type Page } from './Sidebar.tsx'
import './cashier.css'

const COMPACT_KEY = 'counterly.sidebarCompact'

const PAGES = { dashboard: Dashboard, checkout: Checkout, held: HeldOrders, shift: ShiftSummary, price: PriceCheck }

export default function CashierApp({ page, user }: { page: Page; user: User }) {
  const [shift, dispatch] = useShift(user.id)
  const branch = useBranchName(user.branchId)
  const [leaving, setLeaving] = useState(false)
  const zoom = useFitToHeight()
  const [compact, setCompact] = useState(() => localStorage.getItem(COMPACT_KEY) === 'true')

  useEffect(() => {
    localStorage.setItem(COMPACT_KEY, String(compact))
  }, [compact])

  function logOut() {
    // A finished shift is cleared so the next sign-in starts fresh.
    if (shift.closed) setTimeout(() => localStorage.removeItem(shiftKey(user.id)))
    clearUser()
    window.location.hash = '#/signin'
  }

  const Current = PAGES[page]
  const role = user.role ? user.role[0].toUpperCase() + user.role.slice(1) : 'Cashier'

  return (
    <div className={`cashier cashier--${page}${compact ? ' cashier--compact' : ''}`} style={{ '--zoom': zoom } as CSSProperties}>
      <Sidebar links={CASHIER_LINKS} label="Cashier" page={page} compact={compact} onToggle={() => setCompact((c) => !c)} name={user.fullName} detail={`${role} · ${branch}`} onLogout={() => setLeaving(true)} />
      <Current shift={shift} dispatch={dispatch} cashier={{ name: user.fullName, branch }} />
      {leaving && (
        <LogoutDialog
          open={!shift.closed}
          heldCount={shift.held.length}
          onStay={() => setLeaving(false)}
          onLogout={logOut}
          onEndShift={() => {
            setLeaving(false)
            window.location.hash = '#/shift'
          }}
        />
      )}
    </div>
  )
}
