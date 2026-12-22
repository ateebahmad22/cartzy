export type CartLine = {
  productId: string
  name: string
  imageUrl: string
  unitPriceCents: number
  compareAtCents: number | null
  quantity: number
  lineTotalCents: number
  stock: number
  maxQuantity: number
}

export type CartView = {
  items: CartLine[]
  count: number
  subtotalCents: number
  shippingCents: number
  totalCents: number
  freeShippingThresholdCents: number
  freeShippingRemainingCents: number
}
