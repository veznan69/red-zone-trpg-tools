<script setup lang="ts">
import { Activity, Info, ShieldCheck } from 'lucide-vue-next'
import RoomPanel from '../components/lan/RoomPanel.vue'
import Card from '../components/ui/Card.vue'
import { useLanStore } from '../stores/lan'

const lan = useLanStore()
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="neon-label text-magenta">LAN SESSION / 局域网房间</p>
        <h1 class="mt-1 text-2xl">局域网跑团房间</h1>
        <p class="mt-1 text-xs text-muted">同一 Wi-Fi 下，由一台设备开房，其他设备输入 IP 与 PIN 加入。</p>
      </div>
      <span class="hud-chip" :class="lan.status === 'connected' ? 'text-mint' : 'text-amber'">
        <Activity class="h-3 w-3" />{{ lan.status }}
      </span>
    </div>

    <RoomPanel />

    <div class="grid gap-4 lg:grid-cols-3">
      <Card title="连接信息" subtitle="当前房间状态">
        <div class="space-y-2 font-mono text-[11px] text-mist">
          <p>模式：{{ lan.mode }}</p>
          <p>状态：{{ lan.status }}</p>
          <p>主机：{{ lan.hostIp || '未设置' }}</p>
          <p>最近同步：{{ lan.lastSyncAt ? new Date(lan.lastSyncAt).toLocaleTimeString('zh-CN') : '暂无' }}</p>
        </div>
      </Card>
      <Card title="使用说明" subtitle="离线优先，局域网增强">
        <ul class="space-y-2 text-[11px] leading-6 text-muted">
          <li>不开房时，所有数据仍保存在本机，与原网页版一致。</li>
          <li>主持人打开房间后，请保持 App 在前台，避免系统停止服务。</li>
          <li>玩家可用浏览器访问主机地址，或在 App 内加入房间。</li>
          <li>剧本原始文件和地图图片不通过房间同步，请各自导入。</li>
        </ul>
      </Card>
      <Card title="安全提示" subtitle="内部使用" accent="volt">
        <ShieldCheck class="mb-3 h-5 w-5 text-volt" />
        <p class="text-[11px] leading-6 text-muted">PIN 只用于同一局域网内握手，不会写入仓库或日志。不要把房间开在公共 Wi-Fi 上。</p>
        <p v-if="lan.error" class="mt-3 flex items-center gap-2 text-[11px] text-danger"><Info class="h-3.5 w-3.5" />{{ lan.error }}</p>
      </Card>
    </div>
  </div>
</template>
