'use client'

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react'
import { addDemoContacts, preparePreview, showcase, showcaseClient, showcaseProvider } from './showcase'
import type { WorkState } from './work'
import { recordInvitationHistory } from './invitations'
import type { Order } from '@/entities/order'
import { providerDemoAccounts } from '@/entities/account'

export type PortfolioCase = {
  photos?: string[]
  id: string
  fields: Record<string, string>
  status: string
  documents?: Partial<Record<'contract' | 'evidence', {id:string; name:string}>>
  history?: {at:string; status:string; note:string}[]
}
export type Project = {
  kind: 'external' | 'safe'
  status: string
  terms: Record<string, string>
  versions: Record<string, string>[]
  events: string[]
  assessment?:import('./results').Assessment
  work?:WorkState
  agreement?: {
    proposer: 'customer' | 'contractor'
    revision: string
    accepted?: number
    completionBy?: 'customer' | 'contractor'
    note?: string
  }
  metrics?: Record<string, string>
  metricsStatus?: string
  published?: boolean
}
export type Reply = {
  fields: Record<string,string>
  status: string
  history?: {status:string; at:string; fields:Record<string,string>; version?:string}[]
}
export type Message = string | {
  author:'customer'|'contractor'
  text:string
  at?:string
  file?:{id:string; name:string; size:number}
}
export type Account = {
  name: string
  company: string
  identity: string
  favorites?: string[]
  readAlerts?: string[]
  verification: string
  legalDraft?: Record<string, string>
  verificationHistory?: {at: string; actor: 'manager' | 'contractor'; status: string; note: string}[]
  profile: Record<string, string | string[]>
  legal: Record<string, string>
  cases: PortfolioCase[]
  responses: Record<string, Reply>
  threads: Record<string, Message[]>
  orders?: Record<string,Order>
  projects: Record<string, Project>
}
type Challenge = {
  phone:string
  code:string
  request?:string
  retryAt:number
  expiresAt:number
}
export type DemoState = {
  challenges?:Partial<Record<'client'|'provider',Challenge>>
  pendingRequest?:Record<string,string> & {draftId:string}
  demoContacts?: boolean
  showcaseProjects?:Record<string,{customer:DemoState['customer'];publication?:Order}>
  savedCustomers?:Record<string,{customer:DemoState['customer'];publication?:Order}>
  customer: Record<string, string | string[]>
  phone: {client?: string; provider?: string}
  confirmed: {client?: string; provider?: string}
  customerAccounts?:Record<string,{
    email?:string
    position?:string
    business?:Partial<Record<'company'|'industry'|'business'|'website'|'scale'|'software',string>>
    muted?:boolean
    prefill?:boolean
  }>
  clients: Record<string, string>
  accounts: Record<string, Account>
  active?: string
  orderId?: string
  editCase?: string
  publication?: Order
  selections?: Record<string,string>
  invites: (Order & {recipient: string; status: string; history?: string[]})[]
}

const initial: DemoState = {
  customer: {}, phone: {}, confirmed: {}, clients: {'79000000000': 'Демо-заказчик'},
  accounts: Object.fromEntries(Object.entries(providerDemoAccounts).map(([phone, account]) => [phone, {
    ...account, profile: {}, legal: {}, cases: [], responses: {}, threads: {}, projects: {},
  }])),
  invites: [],
}

function recordReplyChanges(before:DemoState,after:DemoState) {
  for (const [key,team] of Object.entries(after.accounts)) {
    for (const [id,reply] of Object.entries(team.responses ?? {})) {
      const old = before.accounts[key]?.responses?.[id]
      if (old?.status === reply.status) continue
      const previous = old?.history ?? (old ? [{
        status:old.status, fields:old.fields, at:'', version:before.accounts[key]?.orders?.[id]?.version,
      }] : [])
      reply.history = [...previous,{
        status:reply.status, at:new Date().toISOString(), fields:{...reply.fields}, version:team.orders?.[id]?.version,
      }]
    }
  }
}

function createDemoStore(key: string) {
  const empty = () => key.endsWith('-showcase') ? showcase(initial) : initial
  let state = initial
  let loaded = false
  function load(saved:string | null):DemoState {
    const next = saved ? {...initial,...JSON.parse(saved)} : empty()
    if (key.endsWith('-showcase')) addDemoContacts(next)
    return next
  }
  const listeners = new Set<() => void>()
  function sync(event:StorageEvent) {
    if (event.storageArea !== window.localStorage || (event.key !== key && event.key !== null)) return
    try {
      const saved = window.localStorage.getItem(key)
      state = load(saved)
      loaded = true
      listeners.forEach(listener => listener())
    } catch { /* Keep the last readable snapshot. */ }
  }
  return {
    subscribe(listener: () => void) {
      if (!listeners.size) window.addEventListener('storage',sync)
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (!listeners.size) window.removeEventListener('storage',sync)
      }
    },
    getServerSnapshot: () => initial,
    getSnapshot() {
      if (!loaded && typeof window !== 'undefined') {
        loaded = true
        try {
          const saved = window.localStorage.getItem(key)
          state = load(saved)
          if (state.showcaseProjects && new URLSearchParams(window.location.search).get('demo') === '1') {
            if (key === 'podelu-next-demo-v1-showcase' && new URLSearchParams(window.location.search).get('preview') === '1')
              preparePreview(state,window.location.pathname.split('/').at(-1) || '')
            state.active = showcaseProvider
            state.phone.provider = showcaseProvider
            if (state.phone.client !== showcaseClient) {
              const first = Object.values(state.showcaseProjects)[0]
              state.phone.client = showcaseClient
              state.customer = first.customer
              state.publication = first.publication
            }
          }
        } catch { /* Storage may be unavailable. */ }
      }
      return state
    },
    async updateAgreement(change: (draft: DemoState) => void) {
      const commit = () => {
        // Other tabs may have signed a version before their storage event arrives.
        const saved = window.localStorage.getItem(key)
        if (saved) state = load(saved)
        this.update(change)
      }
      if (navigator.locks) await navigator.locks.request(key+':agreement',commit)
      else commit()
    },
    update(change: (draft: DemoState) => void) {
      const next = structuredClone(this.getSnapshot())
      change(next)
      recordInvitationHistory(next)
      recordReplyChanges(state,next)
      const c = next.customer
      if (next.publication && (c.draftId !== next.publication.id || !c.publishedAt ||
          (next.publication.version && next.publication.version !== c.version) ||
          ('approval' in c && (!c.approval || c.approval !== c.version)))) {
        delete next.publication
        c.publishedAt = ''
        c.listing = ''
      }
      if (next.showcaseProjects && typeof c.draftId === 'string' && next.phone.client === showcaseClient)
        next.showcaseProjects[c.draftId] = {customer:c,publication:next.publication}
      state = next
      try { window.localStorage.setItem(key, JSON.stringify(next)) } catch { /* Keep the session in memory. */ }
      listeners.forEach(listener => listener())
    },
  }
}

const DemoContext = createContext<ReturnType<typeof createDemoStore> | null>(null)

export function DemoProvider({ children, storageKey }: { children: ReactNode; storageKey: string }) {
  const [store] = useState(() => createDemoStore(storageKey))
  return <DemoContext.Provider value={store}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const store = useContext(DemoContext)
  if (!store) throw new Error('DemoProvider is missing')
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)
  return { state, account: state.active ? state.accounts[state.active] : undefined, update: store.update.bind(store), updateAgreement:store.updateAgreement.bind(store) }
}

