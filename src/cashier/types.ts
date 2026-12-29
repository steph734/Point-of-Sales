import type { ActionDispatch } from 'react'
import type { Action, Shift } from './shift.ts'

export type PageProps = {
  shift: Shift
  dispatch: ActionDispatch<[action: Action]>
  cashier: { name: string; branch: string }
}
