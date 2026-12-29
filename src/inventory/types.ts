import type { ActionDispatch } from 'react'
import type { Action, Inventory } from './store.ts'

export type PageProps = {
  state: Inventory
  dispatch: ActionDispatch<[action: Action]>
  branch: string
}
