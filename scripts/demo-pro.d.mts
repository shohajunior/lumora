export type DemoProfile = {
  about: string
  phone: string
  hours: string
  booking_url: string
  photo_url: string
  services: Array<{ name: string; price: string }>
}

export const PRO_PROFILES: Record<string, DemoProfile>
export function seedPro(db: unknown, hospitalId: string, now?: number): Promise<boolean>
