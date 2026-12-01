<script setup lang="ts">
import { ref } from 'vue'
import { ImagePlus } from 'lucide-vue-next'
import { nanoid } from 'nanoid'
import { saveBlob } from '../../lib/db'
import { useMapStore } from '../../stores/map'

const map = useMapStore()
const input = ref<HTMLInputElement | null>(null)
const error = ref('')

async function upload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const url = URL.createObjectURL(file)
  const image = new window.Image()
  image.onload = async () => {
    const blobKey = `map-image-${nanoid(8)}`
    await saveBlob(blobKey, file, file.name)
    map.setImage({ blobKey, width: image.width, height: image.height, name: file.name })
    URL.revokeObjectURL(url)
  }
  image.onerror = () => {
    error.value = '图片读取失败，请更换文件。'
    URL.revokeObjectURL(url)
  }
  image.src = url
  target.value = ''
}
</script>

<template>
  <div v-if="map.state.mode === 'image'" class="space-y-2">
    <input ref="input" type="file" accept="image/*" class="hidden" @change="upload" />
    <button type="button" class="hud-button w-full" @click="input?.click()">
      <ImagePlus class="h-4 w-4" />{{ map.state.image ? '更换场景图片' : '上传场景图片' }}
    </button>
    <p v-if="map.state.image" class="truncate text-[11px] text-muted">
      {{ map.state.image.name }} · {{ map.state.image.width }} × {{ map.state.image.height }}
    </p>
    <p v-if="error" class="text-[11px] text-danger">{{ error }}</p>
    <p class="text-[11px] leading-5 text-muted">图片保存在本机浏览器中；导出会话 JSON 时不含图片，请同桌各自导入同一张图。</p>
  </div>
</template>
