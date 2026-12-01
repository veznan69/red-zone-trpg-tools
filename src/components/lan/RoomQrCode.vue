<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import QRCode from 'qrcode'

const props = defineProps<{ value: string; size?: number }>()
const dataUrl = ref('')

async function render() {
  if (!props.value) {
    dataUrl.value = ''
    return
  }
  try {
    dataUrl.value = await QRCode.toDataURL(props.value, {
      width: props.size || 168,
      margin: 1,
      color: { dark: '#00F0FF', light: '#05070C' },
    })
  } catch (error) {
    console.error('二维码生成失败', error)
    dataUrl.value = ''
  }
}

onMounted(render)
watch(() => props.value, render)
</script>

<template>
  <img v-if="dataUrl" :src="dataUrl" alt="房间地址二维码" class="h-auto w-full max-w-[168px] rounded-lg border border-cyan/30 bg-void" />
  <p v-else class="text-[11px] text-muted">开房后生成二维码</p>
</template>
