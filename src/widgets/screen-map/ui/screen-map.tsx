'use client'

import { ArrowLeft, ArrowRight, ChevronDown } from '@/shared/ui/icons'
import { viewerPath } from '@/shared/routing/routes'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { groups, screens } from '../model/seed'
import { getScreen, screenIds } from '../model/screens'
export function ScreenMap({ active, children }: { active: string; children: ReactNode }) {
  const [role, setRole] = useState('all')
  const [hotspots, setHotspots] = useState(false)
  const router = useRouter()
  const screen = getScreen(active)
  const visible = screenIds.filter(id => role === 'all' || screens[id].role === role || id === active)
  const index = visible.findIndex(id => id === active)
  const prev = visible[index - 1]
  const next = visible[index + 1]
  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
        || (event.target instanceof HTMLElement && event.target.closest('input,textarea,select,[contenteditable],button,a,summary'))) return
      const target = event.key === 'ArrowLeft' ? prev : event.key === 'ArrowRight' ? next : undefined
      if (!target) return
      event.preventDefault()
      router.push(viewerPath(target))
    }
    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  }, [prev, next, router])
  return <div className="viewer next-viewer">
    <aside className="sidebar">
      <header className="side-head"><Link href="/viewer" className="viewer-brand">
        <Image src="/assets/mark.png" width={36} height={36} alt="" />
        <div><strong>ПоДелу</strong><small>КАРТА ЭКРАНОВ</small></div>
      </Link></header>
      <nav className="side-body" aria-label="Экраны прототипа">
        <div className="filters" role="group" aria-label="Фильтр экранов">
          {[['all', 'Все'], ['client', 'Заказчик'], ['provider', 'Исполнитель'], ['manager', 'Менеджер'], ['curator', 'Куратор']].map(([value, label]) =>
            <button type="button" key={value} aria-pressed={role === value} onClick={() => setRole(value)}>{label}</button>)}
        </div>
        {groups.filter(group => group.ids.some(id => visible.includes(id))).map(group => <section className="screen-group" key={group.title}>
          <h2 className="group-title">{group.title}</h2>
          {group.ids.filter(id => visible.includes(id)).map(id => <Link className="screen-link" key={id} href={viewerPath(id)} prefetch={false} aria-current={id === active ? 'page' : undefined}>
            {getScreen(id)?.short}
          </Link>)}
        </section>)}
      </nav>
    </aside>
    <main className="workspace">
      <header className="toolbar"><strong className="screen-title">{screen?.name}</strong>
        <nav className="transport" aria-label="Навигация по экранам">
          {prev && <Link className="tool-square" href={viewerPath(prev)} aria-label="Предыдущий экран"><ArrowLeft size={18}/></Link>}
          <span className="count">{index + 1} / {visible.length}</span>
          {next && <Link className="tool-square" href={viewerPath(next)} aria-label="Следующий экран"><ArrowRight size={18}/></Link>}
        </nav>
        <div className="view-options">
          <button type="button" className="hotspot-toggle" role="switch" aria-checked={hotspots} onClick={() => setHotspots(value => !value)}>
            <span className="switch" /> Кликабельные зоны
          </button>
          <details className="next-inspector"><summary><ChevronDown size={14}/>Описание</summary><div><p>{screen?.description}</p><ul>{screen?.elements.map(item => <li key={item}>{item}</li>)}</ul></div></details>
        </div>
      </header>
      <div className="stage"><div className="browser-frame">
        <div className="browser-bar" aria-hidden="true"><div className="window-dots"><b /><b /><b /></div>
          <div className="address">podelu / {screen?.path}</div>
        </div>
        <div className={'product' + (hotspots ? ' hotspots' : '')} id="product">{children}</div>
      </div></div>
    </main>
  </div>
}

