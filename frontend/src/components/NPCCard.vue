<template>
  <div
    :class="['border rounded-lg p-4 transition-all cursor-pointer',
      isFocused
        ? 'border-teal-500 bg-gray-800'
        : 'border-gray-700 bg-gray-850 hover:border-gray-600']"
    @click="$emit('focus')"
  >
    <div class="flex items-start gap-3 mb-3">
      <div class="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center text-lg font-bold">
        {{ npc.name[0] }}
      </div>
      <div class="flex-1">
        <div class="font-semibold text-gray-100">{{ npc.name }}</div>
        <div class="text-sm text-gray-400">{{ npc.role }}</div>
      </div>
    </div>

    <div class="space-y-2">
      <StateBar label="Fear" :value="npc.emotional_state.fear" color="red" />
      <StateBar label="Confidence" :value="npc.emotional_state.confidence" color="blue" />
      <StateBar label="Deception" :value="npc.emotional_state.deception" color="yellow" />

      <div class="pt-2 border-t border-gray-700 mt-3">
        <div class="flex items-center justify-between text-sm">
          <span class="text-gray-400">Trust</span>
          <span :class="['font-semibold', getTrustColor(npc.trust)]">
            {{ Math.round(npc.trust * 100) }}%
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import StateBar from './StateBar.vue'

defineProps({
  npc: Object,
  isFocused: Boolean
})

defineEmits(['focus'])

function getTrustColor(trust) {
  if (trust >= 0.7) return 'text-green-400'
  if (trust >= 0.5) return 'text-yellow-400'
  return 'text-red-400'
}
</script>
