<template>
  <div>
    <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
      <span>{{ label }}</span>
      <span>{{ Math.round(props.value * 100) }}%</span>
    </div>
    <div class="h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        :class="['h-full transition-all duration-500', colorClass]"
        :style="{ width: `${props.value * 100}%` }"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, default: '' },
  value: { type: Number, default: 0 },
  color: { type: String, default: 'gray' }
})

const colorClass = computed(() => ({
  red: 'bg-red-500',
  blue: 'bg-blue-500',
  yellow: 'bg-yellow-500',
  green: 'bg-green-500',
  purple: 'bg-purple-500',
  teal: 'bg-teal-500',
})[props.color] || 'bg-gray-500')
</script>
