export interface ShelfSet {
  orderId: string
  productId: number
  slug: string
  title: string
  image: string | null
  pieces: number
  minAge: number | null
  value: number | null
  returnedAt: string
}
