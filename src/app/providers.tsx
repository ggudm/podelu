'use client'

import { configureStore } from '@reduxjs/toolkit'
import { useState, type ReactNode } from 'react'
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

export function Providers({ children, mode }: { children: ReactNode; mode: Environment }) {
  const [store] = useState(createStore)
  const storageKey = mode === 'viewer' ? 'podelu-next-demo-v1' : 'podelu-product-demo-v1'
  return <NavigationMode.Provider value={mode}>
    <Provider store={store}>
      <DemoProvider storageKey={storageKey}><WorkspaceMotion>{children}</WorkspaceMotion></DemoProvider>
    </Provider>
  </NavigationMode.Provider>
}

