// @role исполнитель
import { notFound } from 'next/navigation'
import { isScreenId } from '@/shared/routing/routes'
import { ContractorFlow } from '@/views/contractor-flow'

export default async function Page({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params
  const id = 'provider-' + step
  if (!isScreenId(id)) notFound()
  return <main className="product standalone"><ContractorFlow key={id} screen={id} /></main>
}
