<template>
  <div class="min-h-screen bg-gray-900 text-gray-100">
    <header class="border-b border-gray-800 py-4 px-6">
      <h1 class="text-2xl font-bold bg-gradient-to-r from-purple-500 to-teal-500 bg-clip-text text-transparent">
        Executive Decision Simulator
      </h1>
      <p class="text-sm text-gray-400 mt-1">Real-time governance simulation with AI reasoning signals</p>
    </header>

    <MeetingRoom
      v-if="!showReveal"
      @decision-made="handleDecision"
    />

    <RevealScreen
      v-else
      :reveal-data="revealData"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import MeetingRoom from './components/MeetingRoom.vue'
import RevealScreen from './components/RevealScreen.vue'

const showReveal = ref(false)
const revealData = ref(null)

function handleDecision(data) {
  showReveal.value = true
  revealData.value = data
}
</script>
