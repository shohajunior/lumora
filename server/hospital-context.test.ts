import { expect, test } from 'vitest'
import { formatHospitalContext } from './hospital-context'

test('hospital context lists departments with their places and unique roles, never names', () => {
  const text = formatHospitalContext({
    departments: [
      { id: 'd1', name: 'Kardiologiya' },
      { id: 'd2', name: 'Qabulxona' },
    ],
    places: [
      { name: '214-palata', department_id: 'd1' },
      { name: '216-palata', department_id: 'd1' },
    ],
    positions: ['Kardiolog', 'Kardiolog', 'Stomatolog'],
  })
  expect(text).toBe('Kardiologiya (214-palata, 216-palata); Qabulxona. roles: Kardiolog, Stomatolog')
})
