import { providerMarketOrders } from '@/entities/order'

export function GET() {
  return Response.json(providerMarketOrders)
}

