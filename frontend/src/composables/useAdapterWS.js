import { ref } from 'vue'
import { parseNDJSONStreamChunk } from '../lib/ndjson'

export function useAdapterWS() {
  const ws = ref(null)
  const connected = ref(false)
  const messageHandlers = []
  let buffer = ''

  function connect(url) {
    ws.value = new WebSocket(url)

    ws.value.onopen = () => {
      connected.value = true
      console.log('WebSocket connected')
    }

    ws.value.onmessage = (event) => {
      const result = parseNDJSONStreamChunk(event.data, buffer)
      buffer = result.buffer

      result.parts.forEach(part => {
        messageHandlers.forEach(handler => handler(part))
      })
    }

    ws.value.onerror = (error) => {
      console.error('WebSocket error:', error)
    }

    ws.value.onclose = () => {
      connected.value = false
      console.log('WebSocket disconnected')
    }
  }

  function sendMessage(msg) {
    if (ws.value && connected.value) {
      ws.value.send(JSON.stringify(msg))
    }
  }

  function onMessage(handler) {
    messageHandlers.push(handler)
  }

  function disconnect() {
    if (ws.value) {
      ws.value.close()
    }
  }

  return {
    connect,
    sendMessage,
    onMessage,
    disconnect,
    connected
  }
}
