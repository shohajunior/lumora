import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { RouteError } from '@/components/RouteError'
const Compare = lazy(() => import('@/pages/Compare'))
const Chat = lazy(() => import('@/pages/Chat'))
const Hospital = lazy(() => import('@/pages/Hospital'))
const Hospitals = lazy(() => import('@/pages/Hospitals'))
const Landing = lazy(() => import('@/pages/Landing'))
const Legal = lazy(() => import('@/pages/Legal'))
const Login = lazy(() => import('@/pages/Login'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const PatientQr = lazy(() => import('@/pages/PatientQr'))
const AdminApp = lazy(() => import('@/pages/admin/AdminApp'))
const AdminPreview = lazy(() => import('@/pages/admin/Preview'))

const Lazy = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={null}>
    <WhenReady>{children}</WhenReady>
  </Suspense>
)

function WhenReady({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.__finishSayroBoot?.()
  }, [])
  return children
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Lazy><Landing /></Lazy> },
      { path: '/hospitals', element: <Lazy><Hospitals /></Lazy> },
      { path: '/h/:slug', element: <Lazy><Hospital /></Lazy> },
      { path: '/compare', element: <Lazy><Compare /></Lazy> },
      { path: '/chat', element: <Lazy><Chat /></Lazy> },
      { path: '/legal/:doc', element: <Lazy><Legal /></Lazy> },
      { path: '*', element: <Lazy><NotFound /></Lazy> },
    ],
  },
  { path: '/login', element: <Lazy><Login /></Lazy>, errorElement: <RouteError /> },
  { path: '/q/:token', element: <Lazy><PatientQr /></Lazy>, errorElement: <RouteError /> },
  { path: '/r/:slug/:kind/:id', element: <Lazy><PatientQr /></Lazy>, errorElement: <RouteError /> },
  {
    path: '/admin/*',
    errorElement: <RouteError />,
    element: (
      <Suspense fallback={null}>
        <WhenReady>
          {!import.meta.env.VITE_SUPABASE_URL ? <AdminPreview /> : <AdminApp />}
        </WhenReady>
      </Suspense>
    ),
  },
  ...(AdminPreview ? [{ path: '/admin-preview/*', element: <Lazy><AdminPreview /></Lazy> }] : []),
])
