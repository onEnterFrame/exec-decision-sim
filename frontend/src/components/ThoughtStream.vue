<template>
  <div class="bg-gray-850 p-4 overflow-y-auto">
    <h3 class="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">Thought Stream</h3>

    <div class="space-y-3">
      <div
        v-for="(thought, idx) in reversedThoughts"
        :key="idx"
        class="p-3 bg-gray-800 rounded-lg border border-gray-700 text-sm"
      >
        <div v-if="thought.type === 'thought'" class="space-y-2">
          <div class="flex items-center gap-2">
            <span class="font-semibold text-purple-400">{{ thought.npc?.toUpperCase() }}</span>
            <span class="text-xs text-gray-500">{{ new Date(thought.ts).toLocaleTimeString() }}</span>
          </div>

          <div v-if="thought.signal" class="text-xs text-gray-400 space-y-1">
            <div v-if="thought.signal.surfaceSignal" class="text-teal-400 font-medium">
              {{ thought.signal.surfaceSignal }}
            </div>
            <div class="flex gap-3">
              <span v-if="thought.signal.fear !== undefined">Fear: {{ (thought.signal.fear * 100).toFixed(0) }}%</span>
              <span v-if="thought.signal.deceptionSignal !== undefined">Deception: {{ (thought.signal.deceptionSignal * 100).toFixed(0) }}%</span>
            </div>
            <div v-if="thought.signal.leakQuality" class="text-xs">
              Quality: {{ thought.signal.leakQuality }}
            </div>
          </div>
        </div>

        <div v-else-if="thought.type === 'reasoning_summary'" class="space-y-1">
          <div class="font-semibold text-purple-400 text-xs">{{ thought.npc?.toUpperCase() }} Analysis</div>
          <div class="text-gray-300">{{ thought.summary }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  thoughts: Array
})

const reversedThoughts = computed(() => [...props.thoughts].reverse().slice(0, 10))
</script>
