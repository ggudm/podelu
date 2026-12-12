// @role заказчик, исполнитель
import { redirect } from 'next/navigation'
import { viewerPath } from '@/shared/routing/routes'

export default function Viewer() {
  redirect(viewerPath('home-client'))
}
