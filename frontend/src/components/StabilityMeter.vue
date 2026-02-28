<template>
  <div class="flex items-center gap-3">
    <span class="text-sm text-gray-400 font-medium">Stability</span>
    <div class="w-48 h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
      <div
        :class="['h-full transition-all duration-700', stabilityColor]"
        :style="{ width: `${props.stability * 100}%` }"
      />
    </div>
    <span :class="['text-sm font-semibold', stabilityTextColor]">
      {{ Math.round(props.stability * 100) }}%
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  stability: { type: Number, default: 0.78 }
})

const stabilityColor = computed(() => {
  if (props.stability >= 0.7) return 'bg-green-500'
  if (props.stability >= 0.5) return 'bg-yellow-500'
  return 'bg-red-500'
})

const stabilityTextColor = computed(() => {
  if (props.stability >= 0.7) return 'text-green-400'
  if (props.stability >= 0.5) return 'text-yellow-400'
  return 'text-red-400'
})
</script>
