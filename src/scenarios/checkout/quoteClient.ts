import { cartSubtotal } from './cartStore'
import type { CartState, Quote } from './types'

let sequence = 0

export interface QuoteRequest {
  requestKey: string
  response: Promise<Quote>
}

function buildQuote(cart: CartState, requestKey: string): Quote {
  const subtotal = cartSubtotal(cart)
  const discount = cart.coupon ? { code: cart.coupon, amount: 100 } : null
  const shippingFee = cart.shipping === 'express' ? 25 : 0

  return {
    requestKey,
    coupon: cart.coupon,
    shipping: cart.shipping,
    subtotal,
    breakdown: { discount, shippingFee },
    total: subtotal + shippingFee - (discount?.amount ?? 0),
  }
}

/** 模拟报价接口：delayMs 用于复现「慢请求晚到覆盖新响应」 */
export function requestQuote(cart: CartState, delayMs: number): QuoteRequest {
  const requestKey = `quote-${(sequence += 1)}`
  const response = new Promise<Quote>((resolve) => {
    setTimeout(() => resolve(buildQuote(cart, requestKey)), delayMs)
  })

  return { requestKey, response }
}
