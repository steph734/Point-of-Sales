import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './icons.tsx'
import { peso, time, totals, type Line } from './money.ts'

export function ShiftBadge({ closed }: { closed: boolean }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <span className={closed ? 'badge badge--closed' : 'badge'}>
      {closed ? 'Shift closed' : 'Shift open'} · {time(now)}
    </span>
  )
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </header>
  )
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <section className="card stat">
      <h2>{label}</h2>
      <p>{value}</p>
    </section>
  )
}

export function SearchBox({ value, onChange, onEnter, placeholder, autoFocus }: {
  value: string
  onChange: (value: string) => void
  onEnter?: () => void
  placeholder: string
  autoFocus?: boolean
}) {
  return (
    <label className="search">
      <Icon name="search" />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
      />
    </label>
  )
}

export function Totals({ lines }: { lines: Line[] }) {
  const t = totals(lines)
  return (
    <dl className="totals">
      <div><dt>VATable sales</dt><dd>{peso(t.vatable)}</dd></div>
      <div><dt>VAT (12%)</dt><dd>{peso(t.vat)}</dd></div>
      <div><dt>VAT-exempt sales</dt><dd>{peso(t.exempt)}</dd></div>
      <div className="totals-sum"><dt>Total</dt><dd>{peso(t.total)}</dd></div>
    </dl>
  )
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog ref={ref} className="dialog" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }}>
      {children}
    </dialog>
  )
}
