import type { FC } from 'react'
import { runCheckoutRaceScenario } from '../scenarios/checkout/checkoutFlow'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'checkout-quote-race',
  index: '30',
  title: '结算报价竞态',
  description:
    '慢请求晚到覆盖新报价，提交订单时读取已失效的优惠明细。跨购物车 / 报价 / 请求记录三处状态，涉及 3 个文件。',
  triggerLabel: '运行复现',
}

export const CheckoutRaceDemo: FC = () => (
  <DemoCard meta={meta} run={runCheckoutRaceScenario} />
)

CheckoutRaceDemo.displayName = 'CheckoutRaceDemo'
