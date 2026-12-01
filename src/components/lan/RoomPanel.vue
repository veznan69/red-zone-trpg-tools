<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Copy, Info, Link2, Radio, RefreshCw, Server, Wifi } from 'lucide-vue-next'
import { useLanStore } from '../../stores/lan'
import { roomAddressUrl, roomInviteUrl } from '../../lib/lan/lanProtocol'
import Button from '../ui/Button.vue'
import Input from '../ui/Input.vue'
import RoomQrCode from './RoomQrCode.vue'

const lan = useLanStore()
const pin = ref(lan.pin)
const host = ref(lan.hostIp)
const role = ref<'gm' | 'player'>(lan.inviteRole)

const address = computed(() => lan.hostIp ? roomAddressUrl(lan.hostIp) : '')
const inviteLink = computed(() => lan.hostIp ? roomInviteUrl(lan.hostIp, lan.pin, role.value) : '')

onMounted(() => {
  lan.applyInvite(window.location.hash)
  pin.value = lan.pin
  host.value = lan.hostIp
  role.value = lan.inviteRole
})

async function start() {
  await lan.openRoom(pin.value)
}

async function join() {
  await lan.joinRoom(host.value || '127.0.0.1', pin.value, role.value)
}

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
  } catch (error) {
    console.error('复制失败', error)
  }
}
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <section class="rounded-xl border border-magenta/20 bg-magenta/5 p-4">
      <div class="mb-4 flex items-center gap-2">
        <Server class="h-4 w-4 text-magenta" />
        <h3 class="font-mono text-sm uppercase tracking-[0.16em] text-magenta">主持人开房</h3>
      </div>
      <Input v-model="pin" label="房间 PIN（至少 4 位）" placeholder="例如 4826" />
      <div class="mt-3 flex flex-wrap gap-2">
        <Button variant="magenta" :disabled="lan.mode === 'host'" @click="start">
          <Radio class="h-3.5 w-3.5" />开启房间
        </Button>
        <Button variant="ghost" :disabled="lan.mode !== 'host'" @click="lan.closeRoom()">关闭房间</Button>
      </div>
      <div v-if="lan.mode === 'host'" class="mt-4 grid gap-3 rounded-lg border border-white/10 bg-void/50 p-3 text-[11px] sm:grid-cols-[1fr_168px]">
        <div class="space-y-2">
          <p class="flex items-center justify-between font-mono text-mist">
            局域网地址 <span>{{ address || '获取中' }}</span>
            <button v-if="address" type="button" class="text-cyan" @click="copy(address)"><Copy class="h-3.5 w-3.5" /></button>
          </p>
          <p class="flex items-center justify-between font-mono text-mist">
            加入链接（含 PIN，勿公开） <span>{{ inviteLink ? '已生成' : '获取中' }}</span>
            <button v-if="inviteLink" type="button" class="text-cyan" @click="copy(inviteLink)"><Link2 class="h-3.5 w-3.5" /></button>
          </p>
          <p class="font-mono text-mist">WebSocket 端口 <span>8788</span></p>
          <p class="font-mono text-mist">PIN <span>{{ lan.pin }}</span></p>
          <p class="leading-5 text-muted">二维码只包含局域网地址，不含 PIN；扫码后仍需手动输入主持人提供的 PIN。</p>
        </div>
        <RoomQrCode :value="address" />
      </div>
      <p v-if="lan.error" class="mt-4 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-[11px] leading-5 text-danger">
        <Info class="mt-0.5 h-3.5 w-3.5 shrink-0" />{{ lan.error }}
      </p>
    </section>

    <section class="rounded-xl border border-cyan/20 bg-cyan/5 p-4">
      <div class="mb-4 flex items-center gap-2">
        <Wifi class="h-4 w-4 text-cyan" />
        <h3 class="font-mono text-sm uppercase tracking-[0.16em] text-cyan">玩家加入</h3>
      </div>
      <div class="grid gap-3 sm:grid-cols-[1fr_110px]">
        <Input v-model="host" label="主机 IP 或地址" placeholder="192.168.1.20" />
        <label class="block">
          <span class="neon-label">身份</span>
          <select v-model="role" class="hud-input">
            <option value="player">玩家</option>
            <option value="gm">主持人</option>
          </select>
        </label>
      </div>
      <div class="mt-3">
        <Input v-model="pin" label="房间 PIN" placeholder="主持人提供的 PIN" />
      </div>
      <div class="mt-3 flex flex-wrap gap-2">
        <Button :disabled="lan.mode === 'client'" @click="join">加入房间</Button>
        <Button variant="ghost" @click="lan.scanRooms()"><RefreshCw class="h-3.5 w-3.5" />扫描房间</Button>
        <Button variant="ghost" :disabled="lan.mode === 'offline'" @click="lan.closeRoom()">断开</Button>
      </div>
      <div v-if="lan.rooms.length" class="mt-4 space-y-1.5">
        <button
          v-for="room in lan.rooms"
          :key="`${room.name}-${room.host}`"
          type="button"
          class="flex w-full items-center justify-between rounded-lg border border-white/10 bg-void/50 px-3 py-2 text-left text-[11px] hover:border-cyan/40"
          @click="lan.useRoom(room); host = lan.hostIp"
        >
          <span class="text-white">{{ room.name }}</span>
          <span class="font-mono text-muted">{{ room.host }}</span>
        </button>
      </div>
      <p class="mt-4 text-[11px] leading-5 text-muted">
        浏览器不能直接扫描 NSD 服务；请用安卓 App 开房或手动输入主机 IP。收到加入链接后，主机、PIN 与身份会自动预填。
      </p>
    </section>
  </div>
</template>
