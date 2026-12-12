'use client'

import { createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'
import { productRoutes, viewerPath, type Environment, type ScreenId } from './routes'

export const NavigationMode = createContext<Environment>('product')

export function useScreenPath() {
  const mode = useContext(NavigationMode)
  return (id: ScreenId) => mode === 'viewer' ? viewerPath(id) : productRoutes[id]
}

export function useNavigate() {
  const router = useRouter()
  const path = useScreenPath()
  return (id: ScreenId) => router.push(path(id))
}
