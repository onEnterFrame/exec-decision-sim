import { ref } from 'vue'

export function useGeminiLiveClient() {
  const isConnected = ref(false)
  const transcript = ref([])

  function connect(apiKey) {
    console.log('Gemini Live stub: would connect with API key')
    isConnected.value = true
  }

  function sendAudio(audioData) {
    console.log('Gemini Live stub: would send audio', audioData)
  }

  function onTranscript(handler) {
    console.log('Gemini Live stub: transcript handler registered')
  }

  function onThought(handler) {
    console.log('Gemini Live stub: thought handler registered')
  }

  function disconnect() {
    isConnected.value = false
  }

  return {
    connect,
    sendAudio,
    onTranscript,
    onThought,
    disconnect,
    isConnected,
    transcript
  }
}
