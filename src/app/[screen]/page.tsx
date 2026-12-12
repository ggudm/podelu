// @role заказчик, исполнитель
import { notFound, redirect } from 'next/navigation'
import { isScreenId, viewerPath } from '@/shared/routing/routes'

// Preserve bookmarks from the original viewer.
export default async function LegacyScreen({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params
  if (!isScreenId(screen)) notFound()
  redirect(viewerPath(screen))
}
