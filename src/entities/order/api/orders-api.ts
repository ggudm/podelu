import { baseApi } from '@/shared/api/base-api'
import type { Order } from '../model/order'

const ordersApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getOrders: build.query<Order[], void>({
      query: () => 'orders',
      providesTags: ['Orders'],
    }),
  }),
})

export const { useGetOrdersQuery } = ordersApi

