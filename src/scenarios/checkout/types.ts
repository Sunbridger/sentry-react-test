export type ShippingMethod = 'standard' | 'express'

export interface CartItem {
  sku: string
  name: string
  unitPrice: number
  quantity: number
}

export interface CartState {
  items: CartItem[]
  coupon: string | null
  shipping: ShippingMethod
}

export interface QuoteBreakdown {
  discount: { code: string; amount: number } | null
  shippingFee: number
}

export interface Quote {
  requestKey: string
  coupon: string | null
  shipping: ShippingMethod
  subtotal: number
  breakdown: QuoteBreakdown
  total: number
}

export interface QuoteRequestRecord {
  requestKey: string
  coupon: string | null
  shipping: ShippingMethod
  startedAt: number
  resolvedAt?: number
}
