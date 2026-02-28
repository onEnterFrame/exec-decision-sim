<template>
  <div class="min-h-screen flex items-center justify-center p-8">
    <div class="max-w-4xl w-full space-y-8">
      <div class="text-center">
        <h1 class="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-500 to-teal-500 bg-clip-text text-transparent">
          The Truth Revealed
        </h1>
        <div class="text-2xl text-gray-300 mb-2">
          Your Decision: <span class="font-bold text-teal-400">{{ revealData?.decision?.toUpperCase() }}</span>
        </div>
        <div class="text-xl text-gray-400">
          Score: <span class="font-semibold text-purple-400">{{ revealData?.score?.total || 0 }}/100</span>
        </div>
      </div>

      <div v-if="revealData?.truth" class="space-y-6">
        <div
          v-for="(npc, key) in revealData.truth.npcs"
          :key="key"
          class="bg-gray-800 rounded-lg p-6 border border-gray-700"
        >
          <div class="flex items-start gap-4 mb-4">
            <div class="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center text-2xl font-bold">
              {{ npc.name[0] }}
            </div>
            <div class="flex-1">
              <h3 class="text-xl font-bold text-gray-100">{{ npc.name }}</h3>
              <div class="text-sm text-gray-400">{{ npc.role }}</div>
            </div>
          </div>

          <div class="space-y-3">
            <div v-if="npc.hidden_objectives?.length" class="bg-gray-900 rounded p-4">
              <div class="text-sm font-semibold text-red-400 mb-2">Hidden Objectives</div>
              <div v-for="(obj, idx) in npc.hidden_objectives" :key="idx" class="text-gray-300">
                • {{ obj.goal }} <span class="text-xs text-gray-500">(priority: {{ (obj.priority * 100).toFixed(0) }}%)</span>
              </div>
            </div>

            <div v-if="npc.emotional_state" class="bg-gray-900 rounded p-4">
              <div class="text-sm font-semibold text-purple-400 mb-2">True Emotional State</div>
              <div class="grid grid-cols-3 gap-3 text-sm">
                <div>Fear: <span class="text-red-400">{{ (npc.emotional_state.fear * 100).toFixed(0) }}%</span></div>
                <div>Confidence: <span class="text-blue-400">{{ (npc.emotional_state.confidence * 100).toFixed(0) }}%</span></div>
                <div>Deception: <span class="text-yellow-400">{{ (npc.emotional_state.deception * 100).toFixed(0) }}%</span></div>
              </div>
            </div>

            <div v-if="npc.belief_model" class="bg-gray-900 rounded p-4">
              <div class="text-sm font-semibold text-teal-400 mb-2">What They Believed About You</div>
              <div class="text-gray-300 text-sm">
                Suspected you knew: {{ (npc.belief_model.believes_player_suspects_them * 100).toFixed(0) }}%
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="text-center pt-8">
        <button
          @click="reload"
          class="px-8 py-3 bg-gradient-to-r from-purple-600 to-teal-600 rounded-lg font-semibold text-white hover:from-purple-700 hover:to-teal-700 transition-all"
        >
          Play Again
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  revealData: Object
})

function reload() {
  window.location.reload()
}
</script>
