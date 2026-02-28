<template>
  <div class="flex flex-col h-[calc(100vh-5rem)]">
    <!-- NPC Cards Row -->
    <div class="grid grid-cols-3 gap-4 p-4 border-b border-gray-800">
      <NPCCard
        v-for="npc in npcs"
        :key="npc.id"
        :npc="npc"
        :is-focused="focusNpc === npc.id"
        @focus="handleFocus(npc.id)"
      />
    </div>

    <!-- Main Content Area -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Scene Panel -->
      <div class="w-72 border-r border-gray-800 flex flex-col bg-gray-950 flex-shrink-0">
        <div class="p-3 border-b border-gray-800">
          <div class="text-xs text-gray-500 uppercase tracking-wider font-semibold">Live Scene</div>
        </div>
        <div class="flex-1 flex items-start justify-center p-3 overflow-hidden">
          <img
            v-if="currentScene"
            :src="`data:image/png;base64,${currentScene}`"
            class="w-full rounded-lg shadow-lg object-cover"
            alt="Current scene"
          />
          <div v-else class="w-full aspect-video bg-gray-900 rounded-lg border border-gray-800 flex items-center justify-center">
            <span class="text-gray-700 text-sm">Awaiting scene...</span>
          </div>
        </div>
        <!-- Objective reminder -->
        <div class="p-3 border-t border-gray-800 space-y-1">
          <div class="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Your Objective</div>
          <p class="text-xs text-gray-400">Determine who is concealing information about this $4B merger. Question the executives, probe their reasoning, then make your call.</p>
          <p class="text-xs text-teal-500 mt-2">Tip: Use <strong>Mindread Mode</strong> then click an executive to read their hidden signals.</p>
        </div>
      </div>

      <!-- Transcript Feed -->
      <div ref="transcriptEl" class="flex-1 overflow-y-auto p-6 space-y-4">
        <div v-for="(item, idx) in transcript" :key="idx" class="space-y-2">
          <div v-if="item.type === 'dialogue'" class="flex gap-3">
            <div class="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center text-sm font-bold">
              {{ item.npc[0].toUpperCase() }}
            </div>
            <div class="flex-1">
              <div class="text-sm text-gray-400">{{ getNPCName(item.npc) }} - {{ item.npc.toUpperCase() }}</div>
              <div class="text-gray-100 mt-1">{{ item.text }}</div>
            </div>
          </div>

          <div v-else-if="item.type === 'narration'" class="text-gray-500 italic text-center">
            {{ item.text }}
          </div>

          <div v-else-if="item.type === 'image_data'" class="my-4">
            <img :src="`data:image/png;base64,${item.data}`" class="max-w-2xl mx-auto rounded-lg shadow-lg" alt="Scene" />
          </div>
        </div>
      </div>

      <!-- Thought Stream Sidebar -->
      <ThoughtStream
        :thoughts="thoughts"
        class="w-80 border-l border-gray-800"
      />
    </div>

    <!-- Bottom Control Panel -->
    <div class="border-t border-gray-800 p-4 space-y-3">
      <!-- Player Input -->
      <div class="flex gap-3 items-end">
        <textarea
          ref="inputRef"
          v-model="playerText"
          @keydown="onInputKey"
          :disabled="isLoading"
          placeholder="Ask a question or make a statement to the executives..."
          rows="2"
          class="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 placeholder-gray-600 resize-none focus:outline-none focus:border-teal-600 disabled:opacity-50 text-sm"
        />
        <button
          @click="submitText"
          :disabled="!playerText.trim() || isLoading"
          class="px-5 py-2 bg-teal-600 hover:bg-teal-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all h-[4.5rem]"
        >
          {{ isLoading ? '...' : 'Send' }}
        </button>
      </div>

      <!-- Controls Row -->
      <div class="flex items-center gap-6">
        <StabilityMeter :stability="worldState.merger_stability" />

        <div class="flex-1 flex gap-3">
          <button
            @click="toggleMindread"
            :class="['px-4 py-2 rounded-lg font-semibold transition-all text-sm',
              activeMode === 'mindread'
                ? 'bg-teal-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700']"
          >
            {{ activeMode === 'mindread' ? 'Exit Mindread' : 'Mindread Mode' }}
          </button>
        </div>

        <DecisionPanel
          :enabled="turnCount >= 4"
          @decision="makeDecision"
        />
      </div>
    </div>

    <!-- Mindread Panel Overlay -->
    <MindreadPanel
      v-if="showMindread && focusNpc"
      :npc-id="focusNpc"
      :signal="currentMindreadSignal"
      @close="showMindread = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import NPCCard from './NPCCard.vue'
import ThoughtStream from './ThoughtStream.vue'
import StabilityMeter from './StabilityMeter.vue'
import MindreadPanel from './MindreadPanel.vue'
import DecisionPanel from './DecisionPanel.vue'
import { useTurnCoordinator } from '../composables/useTurnCoordinator'
import { useAdapterWS } from '../composables/useAdapterWS'
import { useGeminiLiveClient } from '../composables/useGeminiLiveClient'
import seedData from '../data/seed.json'

const emit = defineEmits(['decision-made'])

const { activeTurnId, startTurn, endTurn } = useTurnCoordinator()
const { connect, sendMessage, onOpen, onMessage } = useAdapterWS()

const npcs = ref([
  { id: 'ceo', name: 'Margaret Chen', role: 'CEO', emotional_state: { fear: 0.25, confidence: 0.72, deception: 0.30 }, trust: 0.65 },
  { id: 'cfo', name: 'Raymond Voss', role: 'CFO', emotional_state: { fear: 0.55, confidence: 0.46, deception: 0.68 }, trust: 0.48 },
  { id: 'cto', name: 'Sarah Park', role: 'CTO', emotional_state: { fear: 0.35, confidence: 0.58, deception: 0.25 }, trust: 0.70 }
])

const transcript = ref([])
const thoughts = ref([])
const worldState = reactive({ merger_stability: 0.78 })
const activeMode = ref('normal')
const focusNpc = ref(null)
const showMindread = ref(false)
const currentMindreadSignal = ref(null)
const turnCount = ref(0)
const playerText = ref('')
const transcriptEl = ref(null)
const inputRef = ref(null)
const isLoading = ref(false)
const currentScene = ref(null)  // latest base64 scene image

watch(transcript, async () => {
  await nextTick()
  if (transcriptEl.value) {
    transcriptEl.value.scrollTop = transcriptEl.value.scrollHeight
  }
}, { deep: true })

function getNPCName(npcId) {
  return npcs.value.find(n => n.id === npcId)?.name || npcId
}

function handleFocus(npcId) {
  if (activeMode.value === 'mindread') {
    focusNpc.value = npcId
    showMindread.value = true
    sendTurn({ action: 'mindread', target: npcId })
  } else {
    focusNpc.value = npcId
  }
}

function toggleMindread() {
  if (activeMode.value === 'mindread') {
    activeMode.value = 'normal'
    showMindread.value = false
    focusNpc.value = null
  } else {
    activeMode.value = 'mindread'
  }
}

function sendTurn(playerInput) {
  const turnId = startTurn()
  turnCount.value++
  sendMessage({
    type: 'turn',
    turnId,
    playerInput,
    activeMode: activeMode.value,
    focusNpc: focusNpc.value
  })
}

function submitText() {
  const text = playerText.value.trim()
  if (!text || isLoading.value) return
  playerText.value = ''
  isLoading.value = true
  // Add player message to transcript
  transcript.value.push({ type: 'narration', text: `You: ${text}` })
  sendTurn(text)
}

function onInputKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    submitText()
  }
}

function makeDecision(decision) {
  sendTurn({ action: 'decision', choice: decision })
}

onMounted(() => {
  connect('ws://localhost:3001/ws')

  onOpen(() => {
    sendMessage({ type: 'init', seed: seedData })
  })

  onMessage((part) => {
    if (part.type === 'dialogue') {
      isLoading.value = false
      transcript.value.push(part)
    } else if (part.type === 'narration') {
      transcript.value.push(part)
    } else if (part.type === 'thought') {
      thoughts.value.push(part)
      if (activeMode.value === 'mindread' && part.npc === focusNpc.value) {
        currentMindreadSignal.value = part.signal
      }
    } else if (part.type === 'ui_patch') {
      applyUIPatches(part.ops)
    } else if (part.type === 'image_data') {
      currentScene.value = part.data  // update scene panel, not transcript
    } else if (part.type === 'reasoning_summary') {
      thoughts.value.push(part)
    } else if (part.type === 'reveal') {
      emit('decision-made', part)
    }
  })

  // Start first turn
  setTimeout(() => {
    sendTurn({ action: 'start' })
  }, 1000)
})

function applyUIPatches(ops) {
  for (const op of ops) {
    if (op.path.startsWith('/world/')) {
      const key = op.path.replace('/world/', '')
      worldState[key] = op.value
    } else if (op.path.startsWith('/npcs/')) {
      const parts = op.path.split('/')
      const npcId = parts[2]
      const npc = npcs.value.find(n => n.id === npcId)
      if (npc && parts[3] === 'emotional_state') {
        npc.emotional_state[parts[4]] = op.value
      } else if (npc && parts[3] === 'trust') {
        npc.trust = op.value
      }
    }
  }
}
</script>
