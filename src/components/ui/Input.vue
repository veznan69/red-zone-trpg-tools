<script setup lang="ts">
defineProps<{ modelValue: string | number; label?: string; type?: string; placeholder?: string; min?: number; max?: number }>()
defineEmits<{ 'update:modelValue': [value: string | number] }>()
</script>

<template>
  <label class="block">
    <span v-if="label" class="neon-label mb-1.5 block">{{ label }}</span>
    <input
      :type="type || 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      :min="min"
      :max="max"
      class="hud-input"
      @input="$emit('update:modelValue', type === 'number' ? Number(($event.target as HTMLInputElement).value) : ($event.target as HTMLInputElement).value)"
    />
  </label>
</template>
