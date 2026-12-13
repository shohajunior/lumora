import { expect, test } from 'vitest'
import { ThresholdsSchema } from './thresholds'

test('accepts sensible thresholds, including the defaults', () => {
  expect(ThresholdsSchema.safeParse({ chiefThreshold: 5, directorThreshold: 15 }).success).toBe(true)
  expect(ThresholdsSchema.safeParse({ chiefThreshold: 1, directorThreshold: 2 }).success).toBe(true)
})

test('the director threshold must be higher than the head doctor threshold', () => {
  expect(ThresholdsSchema.safeParse({ chiefThreshold: 10, directorThreshold: 10 }).success).toBe(false)
  expect(ThresholdsSchema.safeParse({ chiefThreshold: 10, directorThreshold: 5 }).success).toBe(false)
})

test('rejects zero, negative, fractional and absurd values', () => {
  for (const bad of [0, -3, 2.5, 101]) {
    expect(ThresholdsSchema.safeParse({ chiefThreshold: bad, directorThreshold: 150 }).success).toBe(false)
  }
  expect(ThresholdsSchema.safeParse({ chiefThreshold: 5, directorThreshold: 201 }).success).toBe(false)
  expect(ThresholdsSchema.safeParse({ chiefThreshold: '5', directorThreshold: 15 }).success).toBe(false)
})
