import * as Sentry from '@sentry/react'
import { applyCoupon, cartSubtotal, createCart, switchShipping } from './cartStore'
import { requestQuote } from './quoteClient'
import type { CartState, Quote, QuoteRequestRecord } from './types'

const demoTag = {
  demo: 'sentry-react-test',
  scenario: 'checkout-quote-race',
}

interface CheckoutSnapshot {
  cart: CartState
  quote: Quote | null
  requests: QuoteRequestRecord[]
  submitted: boolean
}

function recordResolved(
  state: CheckoutSnapshot,
  requestKey: string,
): void {
  const record = state.requests.find((item) => item.requestKey === requestKey)
  if (record) record.resolvedAt = Date.now()
}

function buildOrderPayload(state: CheckoutSnapshot): {
  payable: number
  discount: number
} {
  const quote = state.quote
  if (!quote) throw new Error('报价缺失，无法提交订单')

  // 业务假设：购物车有优惠券时，报价里一定有优惠明细
  const discount = state.cart.coupon ? quote.breakdown.discount!.amount : 0

  return {
    payable: quote.subtotal + quote.breakdown.shippingFee - discount,
    discount,
  }
}

/**
 * 隐蔽点：慢请求的响应没有做 requestKey 校验，晚到后覆盖了更新的报价；
 * 崩溃点却在「提交订单」里，距离竞态发生的位置很远。
 */
export async function runCheckoutRaceScenario(): Promise<string> {
  const state: CheckoutSnapshot = {
    cart: createCart(),
    quote: null,
    requests: [],
    submitted: false,
  }

  Sentry.addBreadcrumb({
    category: 'checkout',
    level: 'info',
    message: '购物车初始化',
    data: {
      items: state.cart.items.length,
      subtotal: cartSubtotal(state.cart),
      coupon: state.cart.coupon,
      shipping: state.cart.shipping,
    },
  })

  const first = requestQuote(state.cart, 220)
  state.requests.push({
    requestKey: first.requestKey,
    coupon: state.cart.coupon,
    shipping: state.cart.shipping,
    startedAt: Date.now(),
  })

  // 用户在慢请求返回前应用优惠券并切换配送方式
  state.cart = switchShipping(applyCoupon(state.cart, 'SAVE100'), 'express')
  Sentry.addBreadcrumb({
    category: 'checkout',
    message: '应用优惠券并切换顺丰',
    data: {
      coupon: state.cart.coupon,
      shipping: state.cart.shipping,
      requestInFlight: first.requestKey,
    },
  })

  const second = requestQuote(state.cart, 40)
  state.requests.push({
    requestKey: second.requestKey,
    coupon: state.cart.coupon,
    shipping: state.cart.shipping,
    startedAt: Date.now(),
  })

  const secondQuote = await second.response
  recordResolved(state, second.requestKey)
  state.quote = secondQuote
  Sentry.addBreadcrumb({
    category: 'checkout',
    message: '快速请求返回并写入报价',
    data: {
      requestKey: secondQuote.requestKey,
      coupon: secondQuote.coupon,
      shipping: secondQuote.shipping,
      total: secondQuote.total,
      hasDiscount: secondQuote.breakdown.discount !== null,
    },
  })

  const firstQuote = await first.response
  recordResolved(state, first.requestKey)
  // 缺陷：没有按 requestKey / 当前购物车做失效判断，旧报价直接覆盖新报价
  state.quote = firstQuote
  Sentry.addBreadcrumb({
    category: 'checkout',
    level: 'warning',
    message: '较慢的旧请求返回并覆盖报价',
    data: {
      requestKey: firstQuote.requestKey,
      coupon: firstQuote.coupon,
      shipping: firstQuote.shipping,
      total: firstQuote.total,
      hasDiscount: firstQuote.breakdown.discount !== null,
    },
  })

  state.submitted = true

  try {
    buildOrderPayload(state)
    return ''
  } catch (error) {
    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'checkout' },
      extra: {
        cart: state.cart,
        quote: state.quote,
        mismatches: {
          coupon: state.quote?.coupon !== state.cart.coupon,
          shipping: state.quote?.shipping !== state.cart.shipping,
          winningQuote: state.quote?.requestKey,
        },
        requestOrder: state.requests.map((request) => ({
          requestKey: request.requestKey,
          coupon: request.coupon,
          shipping: request.shipping,
          latencyMs: request.resolvedAt
            ? request.resolvedAt - request.startedAt
            : null,
        })),
        submitted: state.submitted,
      },
    })
  }
}
