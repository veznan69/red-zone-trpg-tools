<script setup lang="ts">
import { ref } from 'vue'
import { Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-vue-next'
import Button from '../ui/Button.vue'
import Card from '../ui/Card.vue'
import { useCodexStore } from '../../stores/codex'

const codex = useCodexStore()
const mode = ref<'enemy' | 'role'>('enemy')
const enemyForm = ref({ name: '', hp: 20, armor: '皮衣 SP4', weapons: '', skills: '', note: '', tier: '自定义' })
const roleForm = ref({ key: '', name: '', ability: '', description: '' })
const importText = ref('')
const message = ref('')

function addEnemy() {
  message.value = codex.addEnemy(enemyForm.value) ? '自定义敌人已保存。' : '敌人名称不能为空。'
  if (message.value.includes('已保存')) enemyForm.value.name = ''
}

function addRole() {
  const payload = {
    ...roleForm.value,
    ability: roleForm.value.ability || '自定义能力',
    attributes: {},
    skills: {},
    weapons: '未标注',
    armor: '未标注',
    startingEb: 500,
  }
  message.value = codex.addRole(payload) ? '自定义模板已保存，可在导出 JSON 中补充完整属性与技能。' : '模板 key 与名称不能为空。'
  if (message.value.includes('已保存')) {
    roleForm.value = { key: '', name: '', ability: '', description: '' }
  }
}

function importData() {
  try {
    const count = codex.importBundle(importText.value)
    message.value = `已导入 ${count} 条自定义数据。`
    importText.value = ''
  } catch (error) {
    message.value = error instanceof Error ? `导入失败：${error.message}` : '导入失败：JSON 格式错误'
  }
}

function exportData() {
  const blob = new Blob([codex.exportBundle()], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'red-zone-custom-codex.json'
  anchor.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <Card title="添加自定义数据" subtitle="保存在本机浏览器，可随同步文件之外的图鉴 JSON 导出">
      <div class="flex gap-2">
        <Button :variant="mode === 'enemy' ? 'magenta' : 'ghost'" @click="mode = 'enemy'">敌人</Button>
        <Button :variant="mode === 'role' ? 'magenta' : 'ghost'" @click="mode = 'role'">身份模板</Button>
      </div>
      <div v-if="mode === 'enemy'" class="mt-3 grid gap-2 sm:grid-cols-2">
        <input v-model="enemyForm.name" class="hud-input" placeholder="敌人名称" />
        <input v-model.number="enemyForm.hp" class="hud-input" type="number" min="1" placeholder="生命值" />
        <input v-model="enemyForm.tier" class="hud-input" placeholder="等级" />
        <input v-model="enemyForm.armor" class="hud-input" placeholder="护甲" />
        <input v-model="enemyForm.weapons" class="hud-input" placeholder="武器" />
        <input v-model="enemyForm.skills" class="hud-input" placeholder="技能基准值" />
        <input v-model="enemyForm.note" class="hud-input sm:col-span-2" placeholder="备注" />
        <Button class="sm:col-span-2" @click="addEnemy"><Plus class="h-3.5 w-3.5" />添加敌人</Button>
      </div>
      <div v-else class="mt-3 grid gap-2 sm:grid-cols-2">
        <input v-model="roleForm.key" class="hud-input" placeholder="英文 key，例如 fixer" />
        <input v-model="roleForm.name" class="hud-input" placeholder="身份名称" />
        <input v-model="roleForm.ability" class="hud-input" placeholder="身份能力" />
        <input v-model="roleForm.description" class="hud-input sm:col-span-2" placeholder="描述" />
        <Button class="sm:col-span-2" @click="addRole"><Plus class="h-3.5 w-3.5" />添加模板</Button>
      </div>
      <p v-if="message" class="mt-3 text-[11px] text-amber">{{ message }}</p>
    </Card>

    <Card title="导入 / 导出" subtitle="自定义敌人与身份模板的 JSON 备份">
      <textarea v-model="importText" class="hud-input h-32 w-full resize-y py-2" placeholder="粘贴 custom codex JSON" />
      <div class="mt-3 flex flex-wrap gap-2">
        <Button @click="importData"><Upload class="h-3.5 w-3.5" />导入</Button>
        <Button variant="ghost" @click="exportData"><Download class="h-3.5 w-3.5" />导出</Button>
        <Button variant="ghost" @click="codex.reset()"><RotateCcw class="h-3.5 w-3.5" />清空</Button>
      </div>
      <div class="mt-4 space-y-2 text-[11px] text-mist">
        <div v-for="enemy in codex.customEnemies" :key="enemy.name" class="flex items-center justify-between rounded-lg border border-white/10 bg-void/40 px-3 py-2">
          <span>{{ enemy.name }} · HP {{ enemy.hp }}</span>
          <button type="button" class="text-muted hover:text-danger" @click="codex.removeEnemy(enemy.name)"><Trash2 class="h-3.5 w-3.5" /></button>
        </div>
        <div v-for="role in codex.customRoles" :key="role.key" class="flex items-center justify-between rounded-lg border border-white/10 bg-void/40 px-3 py-2">
          <span>{{ role.name }} · {{ role.ability }}</span>
          <button type="button" class="text-muted hover:text-danger" @click="codex.removeRole(role.key)"><Trash2 class="h-3.5 w-3.5" /></button>
        </div>
        <p v-if="!codex.customEnemies.length && !codex.customRoles.length" class="text-muted">还没有自定义数据。</p>
      </div>
    </Card>
  </div>
</template>
