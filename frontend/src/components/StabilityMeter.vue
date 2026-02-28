<template>
  <div class="flex items-center gap-3">
    <span class="text-sm text-gray-400 font-medium">Stability</span>
    <div class="w-48 h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
      <div
        :class="['h-full transition-all duration-700', getStabilityColor()]"
        :style="{ width: `${stability * 100}%` }"
      />
    </div>
    <span :class="['text-sm font-semibold', getStabilityColor()]">
      {{ Math.round(stability * 100) }}%
    </span>
  </div>
</template>

<script setup>
defineProps({
  stability: Number
})

function getStabilityColor() {
  const s = props.stability
  if (s >= 0.7) return 'bg-green-500 text-green-400'
  if (s >= 0.5) return 'bg-yellow-500 text-yellow-400'
  return 'bg-red-500 text-red-400'
}

const props = defineProps({
  stability: Number
})
</script>
