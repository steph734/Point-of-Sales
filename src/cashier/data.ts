// Sample data taken from the design. Replace with API calls once the server has these endpoints.

export type CategoryId = 'staples' | 'canned' | 'fresh' | 'drinks' | 'household'

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'staples', label: 'Staples' },
  { id: 'canned', label: 'Canned & noodles' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'household', label: 'Household' },
]

export type Product = {
  id: string
  sku: string
  name: string
  price: number
  size: string
  per: string
  category: CategoryId
  vatExempt?: boolean
}

const product = (n: number, id: string, name: string, price: number, size: string, per: string, category: CategoryId, vatExempt?: boolean): Product =>
  ({ id, sku: `GR-${String(n).padStart(3, '0')}`, name, price, size, per, category, vatExempt })

export const PRODUCTS: Product[] = [
  product(1, 'rice', 'Rice', 285, '5 kg', '5 kg bag', 'staples', true),
  product(2, 'oil', 'Cooking oil', 95, '1 L', '1 L bottle', 'staples'),
  product(3, 'sugar', 'White sugar', 85, '1 kg', '1 kg bag', 'staples'),
  product(4, 'noodles', 'Instant noodles', 15, '1 pack', 'pack', 'canned'),
  product(5, 'sardines', 'Canned sardines', 24, '155 g', '155 g can', 'canned'),
  product(6, 'beef', 'Corned beef', 48, '150 g', '150 g can', 'canned'),
  product(7, 'eggs', 'Eggs', 108, '1 dozen', 'dozen', 'fresh', true),
  product(8, 'bananas', 'Bananas', 70, '1 kg', 'kilo', 'fresh', true),
  product(9, 'water', 'Bottled water', 15, '500 mL', '500 mL bottle', 'drinks'),
  product(10, 'soda', 'Soft drink', 75, '1.5 L', '1.5 L bottle', 'drinks'),
  product(11, 'powder', 'Laundry powder', 120, '1 kg', '1 kg pack', 'household'),
  product(12, 'soap', 'Bath soap', 45, '1 bar', 'bar', 'household'),
]

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)!

export function searchProducts(query: string) {
  const q = query.trim().toLowerCase()
  return PRODUCTS.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
}
