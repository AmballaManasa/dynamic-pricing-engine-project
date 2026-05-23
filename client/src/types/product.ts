export type Product = {
  id?: number
  name: string
  basePrice: number
  stock: number
  category: string
  demandScore: number
  currentPrice?: number
  priceFloor?: number
  priceCeiling?: number
  competitorUrl?: string
  competitorPrice?: number
  eventDate?: string
  isStatic?: boolean
  strategyProfile?: string
}

export type ProductPayload = Omit<Product, 'id'>

export type PriceHistory = {
  id?: number
  productId: number
  price: number
  timestamp: string
}

export type CartLock = {
  id?: number
  username: string
  productId: number
  lockedPrice: number
  lockedAt: string
}

export type PriceDropAlert = {
  id?: number
  email: string
  productId: number
  targetPrice: number
  isTriggered?: boolean
  timestamp?: string
}


