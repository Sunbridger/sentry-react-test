import type { CartState, ShippingMethod } from './types'

export function createCart(): CartState {
  return {
    items: [
      { sku: 'SKU-TEA-01', name: '冷萃茶礼盒', unitPrice: 649, quantity: 2 },
    ],
    coupon: null,
    shipping: 'standard',
  }
}

export function cartSubtotal(cart: CartState): number {
  return cart.items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  )
}

export function applyCoupon(cart: CartState, code: string): CartState {
  return { ...cart, coupon: code }
}

export function switchShipping(
  cart: CartState,
  shipping: ShippingMethod,
): CartState {
  return { ...cart, shipping }
}
