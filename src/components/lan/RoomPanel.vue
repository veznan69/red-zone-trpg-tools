<script setup lang="ts">
import { ref } from 'vue'
import { Copy, Radio, RefreshCw, Server, Wifi } from 'lucide-vue-next'
import { useLanStore } from '../../stores/lan'
import Button from '../ui/Button.vue'
import Input from '../ui/Input.vue'

const lan = useLanStore()
const pin = ref(lan.pin)
const host = ref(lan.hostIp)
const role = ref<'gm' | 'player'>('player')

async function start() {
  await lan.openRoom(pin.value)
}

async function join() {
  await lan.joinRoom(host.value || '127.0.0.1', pin.value, role.value)
}

async function copy(value: string) {
  await navigator.clipboard.writeText(value)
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
      <div v-if="lan.mode === 'host'" class="mt-4 space-y-2 rounded-lg border border-white/10 bg-void/50 p-3 text-[11px]">
        <p class="flex items-center justify-between font-mono text-mist">
          局域网地址 <span>{{ lan.hostIp || '获取中' }}:8787</span>
          <button type="button" class="text-cyan" @click="copy(`${lan.hostIp}:8787`)"><Copy class="h-3.5 w-3.5" /></button>
        </p>
        <p class="font-mono text-mist">WebSocket 端口 <span>{{ 8788 }}</span></p>
        <p class="font-mono text-mist">PIN <span>{{ lan.pin }}</span></p>
      </div>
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
    </section>
  </div>
</template>
