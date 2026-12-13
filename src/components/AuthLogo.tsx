export type AuthProvider = 'myid' | 'dmed' | 'password'

export function AuthLogo({ provider, size = 28 }: { provider: AuthProvider; size?: number }) {
  if (provider === 'myid') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" style={{ flex: 'none' }}>
        <rect width="32" height="32" rx="9" fill="#1F4FD8" />
        <path d="M9 22v-8a7 7 0 0 1 14 0v2M12.5 22v-8a3.5 3.5 0 0 1 7 0v8M16 22v-6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="23" cy="22" r="1.4" fill="#FFFFFF" />
      </svg>
    )
  }
  if (provider === 'dmed') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" style={{ flex: 'none' }}>
        <circle cx="16" cy="16" r="16" fill="#0F9D6B" />
        <path d="M16 8v16M8 16h16" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" style={{ flex: 'none' }}>
      <rect width="32" height="32" rx="9" fill="#051F44" />
      <rect x="9" y="14" width="14" height="10" rx="2.5" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      <path d="M12 14v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
