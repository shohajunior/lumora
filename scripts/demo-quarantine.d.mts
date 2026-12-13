export function buildQuarantineRows(now: number, uuid: () => string): {
  rows: Array<Record<string, unknown> & { id: string; analysis: Record<string, unknown>; quarantined: true; counted: false; device_id_hash: string }>
  messages: Array<{ id: string; feedback_id: string; role: 'patient'; content: string; position: number }>
}
