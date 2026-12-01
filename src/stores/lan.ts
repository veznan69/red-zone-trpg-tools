import { defineStore } from 'pinia'
import { nanoid } from 'nanoid'
import type { ConnectionStatus, RoomInfo, RoomMode } from '../types/lan'
import { LanClient } from '../lib/lan/lanClient'
import { makeOp, parseRoomInvite } from '../lib/lan/lanProtocol'
import { applyOperation, applySnapshot, buildSnapshot } from '../lib/lan/roomState'
import { setCommitListener } from '../lib/lan/commitHook'
import { isNative } from '../plugins/lanHost'
import {
  discoverRooms,
  getHostStatus,
  onRoomsFound,
  startHost,
  stopDiscovery,
  stopHost,
  updateHostSnapshot,
} from '../plugins/lanHost'

let client: LanClient | null = null
let broadcastTimer: number | null = null
let roomsListener: (() => void) | null = null

export const useLanStore = defineStore('lan', {
  state: () => ({
    mode: 'offline' as RoomMode,
    status: 'idle' as ConnectionStatus,
    pin: '2468',
    hostIp: '',
    rooms: [] as RoomInfo[],
    error: '',
    inviteRole: 'player' as 'gm' | 'player',
    lastSyncAt: 0,
  }),
  actions: {
    async initialize(inviteQuery = '') {
      const invite = parseRoomInvite(inviteQuery || window.location.hash)
      if (invite.host) this.hostIp = invite.host
      if (invite.pin) this.pin = invite.pin
      if (invite.role) this.inviteRole = invite.role
      const status = await getHostStatus()
      if (status.running && !invite.host) {
        this.mode = 'host'
        this.hostIp = status.ip
        this.pin = status.pin || this.pin
        this.connect(LanClient.urlFor('127.0.0.1', status.wsPort), this.pin, 'gm')
      }
      roomsListener = await onRoomsFound((event) => {
        this.rooms = event.rooms.map((room) => ({ name: room.name, host: room.host, port: room.port }))
      })
    },
    applyInvite(query: string) {
      const invite = parseRoomInvite(query)
      if (invite.host) this.hostIp = invite.host
      if (invite.pin) this.pin = invite.pin
      if (invite.role) this.inviteRole = invite.role
    },
    async openRoom(pin: string) {
      this.error = ''
      this.status = 'starting'
      try {
        if (isNative()) {
          const status = await startHost(pin)
          this.mode = 'host'
          this.pin = status.pin || pin
          this.hostIp = status.ip
          this.connect(LanClient.urlFor('127.0.0.1', status.wsPort), this.pin, 'gm')
          return
        }
        this.mode = 'host'
        this.pin = pin
        this.hostIp = '127.0.0.1'
        this.connect(LanClient.urlFor('127.0.0.1'), this.pin, 'gm')
      } catch (error) {
        this.status = 'error'
        this.error = error instanceof Error ? error.message : '开房失败'
        console.error('开房失败', error)
      }
    },
    async joinRoom(host: string, pin: string, role: 'gm' | 'player' = 'player') {
      this.error = ''
      this.mode = 'client'
      this.connect(LanClient.urlFor(host), pin, role)
    },
    connect(url: string, pin: string, role: 'gm' | 'player') {
      client?.disconnect()
      client = new LanClient(url, pin, role, {
        onStatus: (status, message) => {
          this.status = status === 'connected' ? 'connected' : status === 'error' ? 'error' : 'reconnecting'
          if (message) this.error = message
        },
        onSnapshot: (snapshot) => {
          applySnapshot(snapshot, role)
          this.lastSyncAt = Date.now()
        },
        onOperation: (action, payload) => {
          if (this.mode !== 'host') return
          applyOperation(action, payload)
          this.scheduleBroadcast()
        },
        onError: (message) => {
          this.error = message
          this.status = 'error'
        },
      })
      client.connect()
      setCommitListener((source) => {
        if (this.mode === 'host') {
          this.scheduleBroadcast()
          return
        }
        if (this.mode === 'client' && source !== 'dice') this.error = '房间内编辑请通过同步操作提交'
      })
    },
    scheduleBroadcast() {
      if (broadcastTimer !== null) window.clearTimeout(broadcastTimer)
      broadcastTimer = window.setTimeout(() => {
        broadcastTimer = null
        this.broadcastSnapshot()
      }, 50)
    },
    async broadcastSnapshot() {
      if (this.mode !== 'host') return
      const snapshot = buildSnapshot()
      if (isNative()) await updateHostSnapshot(JSON.stringify(snapshot))
      else client?.sendSnapshot(snapshot)
      this.lastSyncAt = Date.now()
    },
    sendOp(action: string, payload: Record<string, unknown>) {
      if (!client?.connected || this.mode === 'offline') {
        this.error = '未连接到房间主机'
        return
      }
      client.send(makeOp(nanoid(8), action, payload))
    },
    async closeRoom() {
      client?.disconnect()
      client = null
      setCommitListener(null)
      if (this.mode === 'host' && isNative()) await stopHost()
      await stopDiscovery()
      this.mode = 'offline'
      this.status = 'idle'
      this.hostIp = ''
      this.rooms = []
      this.error = ''
    },
    async scanRooms() {
      try {
        await discoverRooms()
      } catch (error) {
        this.error = '浏览器不能直接发现局域网 NSD 服务，请手动输入主机 IP；安卓 App 可自动扫描房间'
        console.error('扫描房间失败', error)
      }
    },
    useRoom(room: RoomInfo) {
      this.hostIp = room.host || room.name
      this.pin = this.pin || '2468'
    },
    dispose() {
      roomsListener?.()
      roomsListener = null
    },
  },
})
