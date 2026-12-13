export const PRO_PROFILES = {
  '00000000-0000-4000-8000-0000000000a1': {
    about: 'Oilaviy klinika: terapiya, kardiologiya, stomatologiya va laboratoriya bir binoda. Tahlil natijalari shu kuni tayyor.',
    phone: '+998 71 200 00 00',
    hours: 'Du–Sha 8:00–20:00',
    booking_url: '',
    photo_url: '',
    services: [
      { name: 'Terapevt qabuli', price: '120 000 soʻm' },
      { name: 'EKG', price: '60 000 soʻm' },
      { name: 'Umumiy qon tahlili', price: '45 000 soʻm' },
      { name: 'Stomatolog koʻrigi', price: '80 000 soʻm' },
    ],
  },
  '00000000-0000-4000-8000-00000000d104': {
    about: 'Buxoro markazidagi diagnostika markazi: UZI, laboratoriya va mutaxassislar qabuli.',
    phone: '+998 65 220 00 00',
    hours: 'Har kuni 8:00–18:00',
    booking_url: '',
    photo_url: '',
    services: [
      { name: 'UZI (qorin boʻshligʻi)', price: '150 000 soʻm' },
      { name: 'Kardiolog qabuli', price: '140 000 soʻm' },
      { name: 'Qon tahlili', price: '40 000 soʻm' },
    ],
  },
}

const YEAR = 365 * 24 * 3600_000

export async function seedPro(db, hospitalId, now = Date.now()) {
  const profile = PRO_PROFILES[hospitalId]
  if (!profile) return false
  const { error } = await db.from('hospitals').update({ pro_until: new Date(now + YEAR).toISOString() }).eq('id', hospitalId)
  if (error) {
    console.warn(`Pro skipped (apply the hospital_pro migration first): ${error.message}`)
    return false
  }
  const { error: profileError } = await db.from('hospital_profiles').upsert({ hospital_id: hospitalId, ...profile, updated_at: new Date(now).toISOString() })
  if (profileError) throw profileError
  return true
}
