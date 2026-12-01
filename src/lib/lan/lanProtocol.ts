import { z } from 'zod'

export const LAN_PROTOCOL_VERSION = 1

const base = z.object({ version: z.number().int().min(1) })
const role = z.enum(['gm', 'player'])

export const helloSchema = base.extend({
  type: z.literal('hello'),
  pin: z.string().min(4),
  role,
})

export const snapshotSchema = base.extend({
  type: z.literal('snapshot'),
  snapshot: z.record(z.string(), z.unknown()),
})

export const welcomeSchema = base.extend({
  type: z.literal('welcome'),
  role,
  snapshot: z.record(z.string(), z.unknown()),
})

export const opSchema = base.extend({
  type: z.literal('op'),
  id: z.string(),
  action: z.string(),
  payload: z.record(z.string(), z.unknown()),
})

export const errorSchema = base.extend({
  type: z.literal('error'),
  message: z.string(),
})

export function parseLanMessage(text: string): Record<string, unknown> {
  const json: unknown = JSON.parse(text)
  if (!json || typeof json !== 'object') throw new Error('消息格式错误')
  const message = json as Record<string, unknown>
  if (typeof message.version !== 'number' || message.version !== LAN_PROTOCOL_VERSION) {
    throw new Error(`协议版本不兼容：需要 ${LAN_PROTOCOL_VERSION}`)
  }
  return message
}

export function makeHello(pin: string, roleValue: 'gm' | 'player'): string {
  return JSON.stringify({ type: 'hello', version: LAN_PROTOCOL_VERSION, pin, role: roleValue })
}

export function makeOp(id: string, action: string, payload: Record<string, unknown>): string {
  return JSON.stringify({ type: 'op', version: LAN_PROTOCOL_VERSION, id, action, payload })
}
