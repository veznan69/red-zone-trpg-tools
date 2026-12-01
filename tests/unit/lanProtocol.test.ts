import { describe, expect, it } from 'vitest'
import { LAN_PROTOCOL_VERSION, makeHello, makeOp, parseLanMessage, parseRoomInvite, roomAddressUrl } from '../../src/lib/lan/lanProtocol'

describe('局域网协议', () => {
  it('序列化握手消息并校验版本', () => {
    const message = parseLanMessage(makeHello('4826', 'gm'))
    expect(message.type).toBe('hello')
    expect(message.version).toBe(LAN_PROTOCOL_VERSION)
    expect(message.pin).toBe('4826')
  })

  it('拒绝旧版本消息', () => {
    expect(() => parseLanMessage(JSON.stringify({ type: 'op', version: 0 }))).toThrow('协议版本不兼容')
  })

  it('序列化操作消息', () => {
    const message = parseLanMessage(makeOp('op-1', 'map.toggleFog', { cell: '3:4' }))
    expect(message.action).toBe('map.toggleFog')
    expect(message.payload).toEqual({ cell: '3:4' })
  })

  it('解析 hash 路由中的房间邀请参数', () => {
    expect(parseRoomInvite('?host=192.168.1.8&pin=4826&role=gm')).toEqual({
      host: '192.168.1.8',
      pin: '4826',
      role: 'gm',
    })
    expect(parseRoomInvite('#/room?host=10.0.0.2')).toEqual({ host: '10.0.0.2' })
  })

  it('生成不含 PIN 的局域网网页地址', () => {
    expect(roomAddressUrl('http://192.168.1.8/')).toBe('http://192.168.1.8:8787')
  })
})
