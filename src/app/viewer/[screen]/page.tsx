// @role заказчик, исполнитель
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { getScreen, ScreenMap } from '@/widgets/screen-map'
import { CustomerFlow } from '@/views/customer-flow'
import { ContractorFlow } from '@/views/contractor-flow'

type Props = { params: Promise<{ screen: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getScreen((await params).screen)?.name ?? 'Экран не найден' }
}

export default async function Screen({ params }: Props) {
  await connection()
  const { screen } = await params
  const info = getScreen(screen)
  if (!info) notFound()
  return <ScreenMap active={screen}>
    {info.role === 'client' ? <CustomerFlow key={screen} screen={screen} /> : <ContractorFlow key={screen} screen={screen} />}
  </ScreenMap>
}

