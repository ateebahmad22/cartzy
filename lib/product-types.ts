export type ProductView = {
  id: string
  name: string
  description: string
  category: string
  priceCents: number
  compareAtCents: number | null
  rating: number
  reviewCount: number
  imageUrl: string
  stock: number
  badge: string | null
  featured: boolean
  createdAt: Date
}
