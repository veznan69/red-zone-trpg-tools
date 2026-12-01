<script setup lang="ts">
defineProps<{ title?: string; subtitle?: string; accent?: 'cyan' | 'magenta' | 'volt' }>()
</script>

<template>
  <section class="glass-panel p-4 sm:p-5">
    <header v-if="title || $slots.actions" class="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3
          class="font-mono text-sm uppercase tracking-[0.18em]"
          :class="accent === 'magenta' ? 'text-magenta' : accent === 'volt' ? 'text-volt' : 'text-cyan'"
        >
          {{ title }}
        </h3>
        <p v-if="subtitle" class="mt-1 text-xs text-muted">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>
