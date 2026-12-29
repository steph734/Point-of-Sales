import { Icon, type IconName } from './icons.tsx'

export type Page = 'dashboard' | 'checkout' | 'held' | 'shift' | 'price'

const LINKS: { page: Page; icon: IconName; label: string; short: string }[] = [
  { page: 'dashboard', icon: 'grid', label: 'Dashboard', short: 'Home' },
  { page: 'checkout', icon: 'cart', label: 'POS (Checkout)', short: 'Checkout' },
  { page: 'held', icon: 'pause', label: 'Hold / Recall Orders', short: 'Held' },
  { page: 'shift', icon: 'receipt', label: 'Shift Summary', short: 'Shift' },
  { page: 'price', icon: 'tag', label: 'Price Check', short: 'Price' },
]

export type NavLink = { page: string; href: string; icon: IconName; label: string; short: string }

export const CASHIER_LINKS: NavLink[] = LINKS.map((link) => ({ ...link, href: `#/${link.page}` }))

export default function Sidebar({ links, label, page, name, detail, compact, onToggle, onLogout }: {
  links: NavLink[]
  label: string
  page: string
  compact: boolean
  onToggle: () => void
  name: string
  detail: string
  onLogout: () => void
}) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <aside className={compact ? 'sidebar sidebar--compact' : 'sidebar'}>
      <div className="logo">
        <button
          type="button"
          className="logo-mark"
          onClick={onToggle}
          aria-expanded={!compact}
          aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
          title={compact ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Icon name="receipt" size={22} />
        </button>
        {!compact && 'Counterly'}
      </div>

      <nav aria-label={label}>
        {links.map((link) => (
          <a key={link.page} href={link.href} aria-current={link.page === page ? 'page' : undefined}>
            <Icon name={link.icon} size={compact ? 22 : 20} />
            {compact ? link.short : link.label}
          </a>
        ))}
      </nav>

      <div className="profile">
        <span className="avatar" title={`${name}, ${detail}`}>{initials}</span>
        {!compact && (
          <div>
            <strong>{name}</strong>
            <span>{detail}</span>
          </div>
        )}
      </div>
      <button type="button" className="logout" onClick={onLogout}>
        <Icon name="logout" />
        Logout
      </button>
    </aside>
  )
}
