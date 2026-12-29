import type { ReactNode } from 'react'
import type { CategoryId } from './data.ts'

const PATHS = {
  grid: <><rect x="3.500" y="3.500" width="7" height="7" rx="1.500" /><rect x="13.500" y="3.500" width="7" height="7" rx="1.500" /><rect x="3.500" y="13.500" width="7" height="7" rx="1.500" /><rect x="13.500" y="13.500" width="7" height="7" rx="1.500" /></>,
  cart: <><path d="M3 4h2.500l2.200 11h10l2-8H6.200" /><circle cx="9" cy="19.500" r="1.300" /><circle cx="17" cy="19.500" r="1.300" /></>,
  pause: <><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></>,
  receipt: <><path d="M5.500 3h13v18l-2.200-1.500-2.100 1.500-2.200-1.500L9.800 21l-2.100-1.500L5.500 21z" /><path d="M9 8h6M9 12h6" /></>,
  tag: <><path d="M3.500 3.500h8l9 9-8 8-9-9z" /><circle cx="8" cy="8" r="1.300" /></>,
  logout: <><path d="M13 4H5v16h8" /><path d="M10 12h10m-4-4 4 4-4 4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m16.500 16.500 4 4" /></>,
  print: <><path d="M7 9V3.500h10V9M7 18H4V9h16v9h-3" /><path d="M7 14h10v6.500H7z" /></>,
  staples: <><path d="M9 4h6l-1.500 4h-3z" /><path d="M10.500 8C7.500 9.500 6 12.500 6 16c0 3 1.500 4 3.500 4h5c2 0 3.500-1 3.500-4 0-3.500-1.500-6.500-4.500-8" /></>,
  canned: <><ellipse cx="12" cy="6" rx="6" ry="2.500" /><path d="M6 6v12c0 1.400 2.700 2.500 6 2.500s6-1.100 6-2.500V6M6 12c0 1.400 2.700 2.500 6 2.500s6-1.100 6-2.500" /></>,
  fresh: <><path d="M12 8.500c-1.500-1.500-6-2-6 3.500 0 4 2.500 8.500 4.500 8.500.7 0 .8-.5 1.500-.5s.8.5 1.500.5c2 0 4.500-4.500 4.500-8.500 0-5.500-4.500-5-6-3.500Z" /><path d="M12 8.500C12 6 13 4.500 15 4" /></>,
  drinks: <><path d="M10 3h4v3l1.500 3v11a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V9L10 6z" /><path d="M8.500 12h7M8.500 16h7" /></>,
  household: <><path d="M7 12a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v8H7z" /><path d="M10 10V6.500h4V10M8.500 6.500H16V4.500" /></>,
  box: <><path d="M12 3 20 7.500v9L12 21l-8-4.500v-9z" /><path d="m4 7.500 8 4.500 8-4.500M12 12v9" /></>,
  categories: <><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z" /><circle cx="16.500" cy="16.500" r="3.500" /></>,
  truck: <><path d="M3 6h11v11H3zM14 9h4l3 3.500V17h-7" /><circle cx="7" cy="18" r="1.700" /><circle cx="17" cy="18" r="1.700" /></>,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  download: <><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></>,
  warning: <><path d="M12 4 21 19.500H3z" /><path d="M12 10v4M12 17v.01" /></>,
  barcode: <><path d="M4 5v14M7.500 5v14M10 5v14M13.500 5v14M17 5v14M20 5v14" /></>,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}

export function ProductTile({ category, size }: { category: CategoryId; size: number }) {
  return (
    <span className={`tile tile--${category}`} style={{ width: size, height: size }}>
      <Icon name={category} size={Math.round(size * 0.55)} />
    </span>
  )
}
