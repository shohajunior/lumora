import { expect, test } from 'vitest'
import { feedbackRateRules } from './rate'

test('feedbackRateRules returns the four documented limits', () => {
  expect(feedbackRateRules({ qrId: 'q', deviceHash: 'd', ipHash: 'i' })).toEqual([
    { key: 'dev:d:qr:q:day', max: 2, window_seconds: 86400 },
    { key: 'dev:d:qr:q:gap', max: 1, window_seconds: 600 },
    { key: 'ip:i:qr:q', max: 200, window_seconds: 86400 },
    { key: 'ip:i', max: 500, window_seconds: 86400 },
  ])
})

test('ten patients on one IP are all allowed by the per-QR IP rule (limit is 200)', () => {
  const rule = feedbackRateRules({ qrId: 'q', deviceHash: 'd', ipHash: 'i' }).find((r) => r.key === 'ip:i:qr:q')
  expect(rule?.max).toBeGreaterThanOrEqual(10)
})

test('aiRateRules limits by device AND by ip, so rotating device ids does not bypass it', async () => {
  const { aiRateRules } = await import('./rate')
  expect(aiRateRules('chat', 'dev', 'ip')).toEqual([
    { key: 'chat:dev:dev', max: 40, window_seconds: 3600 },
    { key: 'chat:ip:ip', max: 1500, window_seconds: 3600 },
  ])
  expect(aiRateRules('preview', 'dev', 'ip').map((r) => r.max)).toEqual([20, 500])
  expect(aiRateRules('stt', 'dev', 'ip').map((r) => r.max)).toEqual([20, 500])
})

test('session issuance has an ip limit that hospital wifi will not hit', async () => {
  const { sessionRateRules } = await import('./rate')
  expect(sessionRateRules('ip')).toEqual([{ key: 'sess:ip:ip', max: 600, window_seconds: 3600 }])
})

test("submitRateRules burns the signature first; a replacement skips device rules but burns the target once", async () => {
  const { submitRateRules } = await import("./rate")
  const base = { signature: "sig", qrId: "q", deviceHash: "d", ipHash: "i" }
  const fresh = submitRateRules({ ...base, replacesId: null })
  expect(fresh[0]).toEqual({ key: "used:sig", max: 1, window_seconds: 7200 })
  expect(fresh.slice(1)).toEqual(feedbackRateRules({ qrId: "q", deviceHash: "d", ipHash: "i" }))

  const replacing = submitRateRules({ ...base, replacesId: "old1" })
  expect(replacing.some((r) => r.key.startsWith("dev:"))).toBe(false)
  expect(replacing.map((r) => r.key)).toEqual(["used:sig", "replace:old1", "ip:i:qr:q", "ip:i"])
  expect(replacing[1]).toEqual({ key: "replace:old1", max: 1, window_seconds: 86400 })
})
