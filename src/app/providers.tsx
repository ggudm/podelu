'use client'

import { configureStore } from '@reduxjs/toolkit'
import { useState, useSyncExternalStore, useEffect, type ReactNode } from 'react'
import { NavigationMode } from '@/shared/routing/navigation'
import type { Environment } from '@/shared/routing/routes'
import { Provider } from 'react-redux'
import { baseApi } from '@/shared/api/base-api'
import { DemoProvider } from '@/entities/session'
import { WorkspaceMotion } from '@/shared/ui/flow'

function createStore() {
  return configureStore({
    reducer: { [baseApi.reducerPath]: baseApi.reducer },
    middleware: getDefault => getDefault().concat(baseApi.middleware),
  })
}

const subscribe = () => () => {}
function demoMode(sessionKey:string) {
  const flag = new URLSearchParams(window.location.search).get('demo')
  if (flag !== null) return flag === '1'
  try {return sessionStorage.getItem(sessionKey) === '1'} catch {return false}
}

export function Providers({ children, mode }: { children: ReactNode; mode: Environment }) {
  const [store] = useState(createStore)
  const sessionKey = mode === 'viewer' ? 'podelu:viewer:showcase' : 'podelu:showcase'
  const demo = useSyncExternalStore(subscribe,() => demoMode(sessionKey),() => false)
  useEffect(() => {
    const flag = new URLSearchParams(window.location.search).get('demo')
    if (flag === '1' || flag === '0') {
      try {sessionStorage.setItem(sessionKey,flag)} catch { /* Links still open the requested workspace. */ }
    }
  },[sessionKey])
  const storageKey = (mode === 'viewer' ? 'podelu-next-demo-v1' : 'podelu-product-demo-v1')+(demo ? '-showcase' : '')
  return <NavigationMode.Provider value={mode}>
    <Provider store={store}>
      <DemoProvider key={storageKey} storageKey={storageKey}><WorkspaceMotion>{children}</WorkspaceMotion></DemoProvider>
    </Provider>
  </NavigationMode.Provider>
}

