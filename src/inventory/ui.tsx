import type { FormEvent, ReactNode } from 'react'
import { Dialog } from '../cashier/ui.tsx'
import type { PoStatus } from './data.ts'

export type Tone = 'good' | 'warn' | 'bad'

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`pill pill--${tone}`}>{children}</span>
}

export const PO_TONE: Record<PoStatus, Tone> = { Draft: 'warn', Sent: 'good', Receiving: 'warn', Received: 'good' }

export function FormDialog({ title, submit, onClose, onSubmit, children }: {
  title: string
  submit: string
  onClose: () => void
  onSubmit: (data: FormData) => void
  children: ReactNode
}) {
  function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(new FormData(event.currentTarget))
    onClose()
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <h2>{title}</h2>
      <form className="dialog-form" onSubmit={handle}>
        {children}
        <button type="submit" className="btn btn--primary">{submit}</button>
      </form>
      <button type="button" className="text-btn" onClick={onClose}>Cancel</button>
    </Dialog>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="dialog-field">
      {label}
      {children}
    </label>
  )
}
