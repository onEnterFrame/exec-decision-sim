<template>
  <div class="min-h-screen bg-gray-900 text-gray-100 flex flex-col h-screen">
    <header class="border-b border-gray-800 px-6 py-3 flex items-center gap-6 flex-shrink-0">
      <div>
        <h1 class="text-lg font-bold bg-gradient-to-r from-purple-400 to-teal-400 bg-clip-text text-transparent">
          Executive Decision Simulator
        </h1>
        <p class="text-xs text-gray-500">$4B Meridian Corp merger — you have 60 minutes to decide</p>
      </div>
      <div class="flex-1" />
      <div class="flex items-center gap-2 text-xs text-gray-500">
        <span class="w-2 h-2 bg-teal-500 rounded-full animate-pulse inline-block"></span>
        Session active
      </div>
    </header>

    <div class="flex-1 overflow-hidden">
      <MeetingRoom
        v-if="!showReveal"
        @decision-made="handleDecision"
      />
      <RevealScreen
        v-else
        :reveal-data="revealData"
      />
    </div>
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
