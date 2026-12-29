import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { EyeIcon } from './icons.tsx'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  action?: ReactNode
}

export default function PasswordField({ id, label, action, ...input }: Props) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="field">
      <div className="field-head">
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <div className="control">
        <input id={id} name={id} type={visible ? 'text' : 'password'} required {...input} />
        <button
          type="button"
          className="reveal"
          onClick={() => setVisible((v) => !v)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
        >
          <EyeIcon off={visible} />
        </button>
      </div>
    </div>
  )
}
