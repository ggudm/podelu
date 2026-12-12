// @role заказчик, исполнитель
import Link from 'next/link'

export default function NotFound() {
  return <main className="next-body">
    <h1>Экран не найден</h1>
    <Link className="primary" href="/customer">На главную ПоДелу</Link>
  </main>
}
