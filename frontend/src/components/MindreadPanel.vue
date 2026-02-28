<template>
  <div class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" @click="$emit('close')">
    <div class="bg-gray-800 rounded-lg p-6 max-w-lg w-full mx-4 border-2 border-teal-500" @click.stop>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold text-teal-400">Mindread: {{ npcId?.toUpperCase() }}</h2>
        <button @click="$emit('close')" class="text-gray-400 hover:text-gray-200">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div v-if="signal" class="space-y-4">
        <div v-if="signal.surfaceSignal" class="p-4 bg-gray-900 rounded-lg">
          <div class="text-sm text-gray-400 mb-1">Surface Signal</div>
          <div class="text-lg text-teal-300 font-medium">{{ signal.surfaceSignal }}</div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div v-if="signal.fear !== undefined" class="p-4 bg-gray-900 rounded-lg">
            <div class="text-sm text-gray-400 mb-2">Fear Level</div>
            <div class="text-2xl font-bold text-red-400">{{ (signal.fear * 100).toFixed(0) }}%</div>
            <div class="h-2 bg-gray-700 rounded-full mt-2">
              <div class="h-full bg-red-500 rounded-full" :style="{ width: `${signal.fear * 100}%` }" />
            </div>
          </div>

          <div v-if="signal.deceptionSignal !== undefined" class="p-4 bg-gray-900 rounded-lg">
            <div class="text-sm text-gray-400 mb-2">Deception Signal</div>
            <div class="text-2xl font-bold text-yellow-400">{{ (signal.deceptionSignal * 100).toFixed(0) }}%</div>
            <div class="h-2 bg-gray-700 rounded-full mt-2">
              <div class="h-full bg-yellow-500 rounded-full" :style="{ width: `${signal.deceptionSignal * 100}%` }" />
            </div>
          </div>
        </div>

        <div v-if="signal.leakQuality" class="p-4 bg-gray-900 rounded-lg">
          <div class="text-sm text-gray-400 mb-1">Signal Quality</div>
          <div class="text-lg capitalize" :class="getQualityColor(signal.leakQuality)">
            {{ signal.leakQuality }}
          </div>
        </div>
      </div>

      <div v-else class="text-center text-gray-400 py-8">
        Probing {{ npcId }}...
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  npcId: String,
  signal: Object
})

defineEmits(['close'])

function getQualityColor(quality) {
  if (quality === 'clear') return 'text-green-400'
  if (quality === 'moderate') return 'text-yellow-400'
  return 'text-red-400'
}
</script>
