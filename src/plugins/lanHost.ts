import { Capacitor, registerPlugin } from '@capacitor/core'

export interface LanHostStatus {
  running: boolean
  pin: string
  ip: string
  httpPort: number
  wsPort: number
}

export interface RoomsEvent {
  rooms: Array<{ name: string; host: string; port: number }>
}

export interface LanHostPluginInterface {
  startHost(options: { pin: string }): Promise<LanHostStatus>
  stopHost(): Promise<LanHostStatus>
  updateSnapshot(options: { snapshot: string }): Promise<void>
  getStatus(): Promise<LanHostStatus>
  discoverRooms(): Promise<{ started: boolean }>
  stopDiscovery(): Promise<void>
  addListener(eventName: 'roomsFound', listenerFunc: (event: RoomsEvent) => void): Promise<{ remove: () => void }>
}

const LanHost = registerPlugin<LanHostPluginInterface>('LanHost')

export const isNative = (): boolean => Capacitor.isNativePlatform()

export async function startHost(pin: string): Promise<LanHostStatus> {
  if (!isNative()) throw new Error('开房功能需要安卓 App')
  return LanHost.startHost({ pin })
}

export async function stopHost(): Promise<LanHostStatus> {
  if (!isNative()) throw new Error('停止房间功能需要安卓 App')
  return LanHost.stopHost()
}

export async function updateHostSnapshot(snapshot: string): Promise<void> {
  if (!isNative()) return
  return LanHost.updateSnapshot({ snapshot })
}

export async function getHostStatus(): Promise<LanHostStatus> {
  if (!isNative()) return { running: false, pin: '', ip: '', httpPort: 8787, wsPort: 8788 }
  return LanHost.getStatus()
}

export async function discoverRooms(): Promise<{ started: boolean }> {
  if (!isNative()) throw new Error('局域网发现需要安卓 App')
  return LanHost.discoverRooms()
}

export async function onRoomsFound(listener: (event: RoomsEvent) => void): Promise<() => void> {
  if (!isNative()) return () => undefined
  const handle = await LanHost.addListener('roomsFound', listener)
  return handle.remove
}

export async function stopDiscovery(): Promise<void> {
  if (!isNative()) return
  return LanHost.stopDiscovery()
}
