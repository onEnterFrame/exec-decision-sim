import { ref } from 'vue'
import { parseNDJSONStreamChunk } from '../lib/ndjson'

export function useAdapterWS() {
  const ws = ref(null)
  const connected = ref(false)
  const messageHandlers = []
  const openHandlers = []
  let buffer = ''

  function connect(url) {
    ws.value = new WebSocket(url)

    ws.value.onopen = () => {
      connected.value = true
      console.log('WebSocket connected')
      openHandlers.forEach(h => h())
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
    } else {
      console.warn('sendMessage called before WS connected — message dropped:', msg.type)
    }
  }

  function onOpen(handler) {
    openHandlers.push(handler)
  }

  function onMessage(handler) {
    messageHandlers.push(handler)
  }

  function disconnect() {
    if (ws.value) ws.value.close()
  }

  return { connect, sendMessage, onOpen, onMessage, disconnect, connected }
}
