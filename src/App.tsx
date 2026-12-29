import { useEffect, useSyncExternalStore } from 'react'
import { canOpen, isRole, ROLES } from './access.ts'
import AccessNotice from './AccessNotice.tsx'
import AuthPage from './auth/AuthPage.tsx'
import { clearUser, getUser } from './auth/session.ts'
import { useVerifiedUser } from './auth/useVerifiedUser.ts'
import CashierApp from './cashier/CashierApp.tsx'
import type { Page as CashierPage } from './cashier/Sidebar.tsx'
import InventoryApp, { type InventoryPage } from './inventory/InventoryApp.tsx'

const PUBLIC_PAGES = ['signup', 'forgot'] as const

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function App() {
  const route = useSyncExternalStore(subscribe, () => window.location.hash).replace(/^#\/?/, '')
  const stored = getUser()
  const publicPage = PUBLIC_PAGES.find((p) => p === route)
  const { user, error, retry } = useVerifiedUser(publicPage ? undefined : stored?.token, route)

  const role = user && isRole(user.role) ? user.role : null

  // Send signed-out visitors to sign-in, and signed-in users to a page their role allows.
  let redirect: string | null = null
  if (!publicPage) {
    if (!stored) redirect = route === 'signin' || route === '' ? null : 'signin'
    else if (role && !canOpen(role, route)) redirect = ROLES[role].home
  }
  useEffect(() => {
    if (redirect) window.location.replace(`#/${redirect}`)
  }, [redirect])

  if (publicPage) return <AuthPage mode={publicPage} />
  if (!stored) return <AuthPage mode="signin" />

  const signOut = () => {
    clearUser()
    window.location.hash = '#/signin'
  }

  // Nothing is shown until the server has confirmed the role.
  if (error) return <AccessNotice title="Can't check your access" text={error} onRetry={retry} onSignOut={signOut} />
  if (!user) return <AccessNotice title="Checking your access…" />
  if (!role) return <AccessNotice title="No access" text={`The role "${user.role}" has no screens yet. Ask an administrator.`} onSignOut={signOut} />
  if (redirect) return null

  return role === 'inventory_manager'
    ? <InventoryApp key={user.id} page={route as InventoryPage} user={user} />
    : <CashierApp key={user.id} page={route as CashierPage} user={user} />
}

export default App
