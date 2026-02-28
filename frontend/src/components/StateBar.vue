<template>
  <div>
    <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
      <span>{{ label }}</span>
      <span>{{ Math.round(value * 100) }}%</span>
    </div>
    <div class="h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        :class="['h-full transition-all duration-500', getColorClass()]"
        :style="{ width: `${value * 100}%` }"
      />
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: String,
  value: Number,
  color: String
})

function getColorClass() {
  const colors = {
    red: 'bg-red-500',
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    teal: 'bg-teal-500'
  }
  return colors[props.color] || 'bg-gray-500'
}

const props = defineProps({
  color: String
})
</script>
