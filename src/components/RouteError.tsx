import { useEffect } from 'react'
import { useRouteError } from 'react-router'
import { isChunkError, recover } from '@/lib/chunk-recovery'

export function RouteError() {
  const error = useRouteError()
  const chunk = isChunkError(error)
  useEffect(() => {
    if (chunk) recover()
  }, [chunk])
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: 24, fontFamily: "'Manrope', sans-serif", textAlign: 'center' }}>
      <img src="/logo.png" alt="Sayro" style={{ height: 64, width: 'auto' }} />
      <button
        type="button"
        onClick={() => window.location.reload()}
        style={{ height: 52, padding: '0 28px', borderRadius: 999, border: 'none', background: '#FDCC0D', color: '#051F44', fontFamily: 'inherit', fontSize: 17, fontWeight: 600, cursor: 'pointer' }}
      >
        Reload
      </button>
    </div>
  )
}
