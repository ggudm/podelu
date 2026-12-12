// @role заказчик, исполнитель, менеджер, куратор
import '@fontsource-variable/onest'
import { Concept } from '@/views/concept'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { isScreenId } from '@/shared/routing/routes'
import { getScreen, ScreenMap } from '@/widgets/screen-map'
import { CustomerFlow } from '@/views/customer-flow'
import { ContractorFlow } from '@/views/contractor-flow'

type Props = { params: Promise<{ screen: string }>; searchParams:Promise<{filter?:string}> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getScreen((await params).screen)?.name ?? 'Экран не найден' }
}

export default async function Screen({ params, searchParams }: Props) {
  await connection()
  const { screen } = await params
  const info = getScreen(screen)
  if (!info || !isScreenId(screen)) notFound()
  const {filter} = await searchParams
  return <ScreenMap active={screen} filter={filter && ['client','provider','manager','curator'].includes(filter) ? filter : undefined}>
    {screen === 'home-client' ? <Concept /> : info.role === 'client' ? <CustomerFlow key={screen} screen={screen} /> : <ContractorFlow key={screen} screen={screen} />}
  </ScreenMap>
}

