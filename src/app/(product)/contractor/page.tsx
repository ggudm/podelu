// @role исполнитель
import { ContractorFlow } from '@/views/contractor-flow'

export const metadata = { title: 'Для исполнителей' }

export default function ContractorHome() {
  return <main className="product standalone"><ContractorFlow screen="home-provider" /></main>
}
