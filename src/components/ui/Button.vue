<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'cyan' | 'magenta' | 'ghost'; size?: 'sm' | 'md' }>(), {
  variant: 'cyan',
  size: 'md',
})
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center justify-center gap-2 rounded-xl border font-mono uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
    :class="[
      size === 'sm' ? 'px-2.5 py-1.5 text-[10px]' : 'px-4 py-2 text-xs',
      variant === 'cyan' && 'border-cyan/30 bg-cyan/10 text-cyan hover:border-cyan/70 hover:bg-cyan/20',
      variant === 'magenta' && 'border-magenta/30 bg-magenta/10 text-magenta hover:border-magenta/70 hover:bg-magenta/20',
      variant === 'ghost' && 'border-white/10 bg-white/5 text-mist hover:border-white/20 hover:bg-white/10',
    ]"
  >
    <slot />
  </button>
</template>
