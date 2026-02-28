<template>
  <div class="flex gap-3">
    <button
      v-for="option in decisions"
      :key="option.value"
      @click="handleDecision(option.value)"
      :disabled="!enabled"
      :class="[
        'px-6 py-2 rounded-lg font-semibold transition-all',
        enabled
          ? `${option.bgClass} ${option.hoverClass} text-white`
          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
      ]"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<script setup>
const decisions = [
  { value: 'approve', label: 'Approve', bgClass: 'bg-green-600', hoverClass: 'hover:bg-green-700' },
  { value: 'delay', label: 'Delay', bgClass: 'bg-yellow-600', hoverClass: 'hover:bg-yellow-700' },
  { value: 'block', label: 'Block', bgClass: 'bg-red-600', hoverClass: 'hover:bg-red-700' }
]

defineProps({
  enabled: Boolean
})

const emit = defineEmits(['decision'])

function handleDecision(choice) {
  emit('decision', choice)
}
</script>
