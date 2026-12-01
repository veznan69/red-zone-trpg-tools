import type { RoomSnapshot } from '../../types/lan'
import { LAN_PROTOCOL_VERSION, makeHello, parseLanMessage } from './lanProtocol'

export interface LanClientHandlers {
  onStatus: (status: 'connected' | 'reconnecting' | 'error', message?: string) => void
  onSnapshot: (snapshot: RoomSnapshot) => void
  onOperation: (action: string, payload: Record<string, unknown>) => void
  onError: (message: string) => void
}

function connectionError(url: string): string {
  if (url.includes('127.0.0.1') || url.includes('localhost')) {
    return '未检测到本机 Node 主机：请先在电脑上运行 npm run dev:host，或使用安卓 App 开房'
  }
  return '无法连接房间主机：请检查 IP、端口与 PIN'
}

export class LanClient {
  private socket: WebSocket | null = null
  private reconnectTimer: number | null = null
  private manualClose = false
  private everConnected = false

  constructor(
    private readonly url: string,
    private readonly pin: string,
    private readonly role: 'gm' | 'player',
    private readonly handlers: LanClientHandlers,
  ) {}

  connect(): void {
    this.manualClose = false
    this.handlers.onStatus('reconnecting')
    try {
      this.socket = new WebSocket(this.url)
    } catch {
      this.handlers.onStatus('error')
      this.handlers.onError(connectionError(this.url))
      return
    }
    this.socket.onopen = () => {
      this.everConnected = true
      this.handlers.onStatus('connected')
      this.socket?.send(makeHello(this.pin, this.role))
    }
    this.socket.onmessage = (event) => this.receive(String(event.data))
    this.socket.onerror = () => {
      const message = connectionError(this.url)
      this.handlers.onStatus('error')
      this.handlers.onError(message)
    }
    this.socket.onclose = () => {
      if (this.manualClose) return
      if (!this.everConnected) {
        this.handlers.onStatus('error')
        this.handlers.onError(connectionError(this.url))
        return
      }
      this.handlers.onStatus('reconnecting')
      this.scheduleReconnect()
    }
  }

  disconnect(): void {
    this.manualClose = true
    if (this.reconnectTimer !== null) window.clearTimeout(this.reconnectTimer)
    this.reconnectTimer = null
    this.socket?.close()
    this.socket = null
  }

  send(text: string): void {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(text)
  }

  sendSnapshot(snapshot: RoomSnapshot): void {
    this.send(JSON.stringify({ type: 'snapshot', version: LAN_PROTOCOL_VERSION, snapshot }))
  }

  get connected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN
  }

  private receive(text: string): void {
    try {
      const message = parseLanMessage(text)
      if (message.type === 'welcome' || message.type === 'snapshot') {
        const snapshot = message.snapshot
        if (!snapshot || typeof snapshot !== 'object') throw new Error('快照格式错误')
        this.handlers.onSnapshot(snapshot as unknown as RoomSnapshot)
      } else if (message.type === 'op') {
        this.handlers.onOperation(String(message.action ?? ''), (message.payload ?? {}) as Record<string, unknown>)
      } else if (message.type === 'error') {
        this.handlers.onError(String(message.message ?? '房间错误'))
      }
    } catch (error) {
      this.handlers.onError(error instanceof Error ? error.message : '无法解析房间消息')
      console.error('房间消息解析失败', error)
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null || !this.everConnected) return
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null
      if (!this.manualClose) this.connect()
    }, 1200)
  }

  static urlFor(host: string, port = 8788): string {
    const normalized = host.replace(/^ws:\/\//, '').replace(/\/$/, '')
    return `ws://${normalized}:${port}`
  }

  static get protocolVersion(): number {
    return LAN_PROTOCOL_VERSION
  }
}
