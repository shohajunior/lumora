import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import './i18n'
import './styles/index.css'
import { installChunkRecovery } from './lib/chunk-recovery'
import { router } from './router'

declare global {
  interface Window {
    __landBootStarted?: number
    __finishSayroBoot?: () => void
  }
}

installChunkRecovery()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
