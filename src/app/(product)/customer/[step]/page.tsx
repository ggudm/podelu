// @role заказчик
import { notFound } from 'next/navigation'
import { isScreenId } from '@/shared/routing/routes'
import { CustomerFlow } from '@/views/customer-flow'

export default async function Page({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params
  const id = 'client-' + step
  if (!isScreenId(id)) notFound()
  return <main className="product standalone"><CustomerFlow key={id} screen={id} /></main>
}
