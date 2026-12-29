// Which role may open which screens. Anything not listed here is refused.
export const ROLES = {
  cashier: {
    home: 'dashboard',
    pages: ['dashboard', 'checkout', 'held', 'shift', 'price'],
  },
  inventory_manager: {
    home: 'inventory',
    pages: ['inventory', 'inventory/products', 'inventory/categories', 'inventory/suppliers', 'inventory/purchase-orders', 'inventory/receiving', 'inventory/bad-orders', 'inventory/labels'],
  },
} as const

export type Role = keyof typeof ROLES

export const isRole = (role: string): role is Role => Object.hasOwn(ROLES, role)

export const canOpen = (role: Role, page: string) => (ROLES[role].pages as readonly string[]).includes(page)
