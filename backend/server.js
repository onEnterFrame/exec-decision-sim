import express from 'express'
import { WebSocketServer } from 'ws'
import dotenv from 'dotenv'
import { updateNPCState } from './src/npcEngine.js'
import { generateBeats } from './src/beatGenerator.js'
import { calculateReveal } from './src/decisionEngine.js'
import { generateSceneImage } from './src/geminiAdapter.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 3001

app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

const server = app.listen(port, () => {
  console.log(`Backend server running on port ${port}`)
})

const wss = new WebSocketServer({ server, path: '/ws' })

const connectionStates = new Map()

wss.on('connection', (ws) => {
  console.log('Client connected')

  const connectionId = Math.random().toString(36).slice(2)
  connectionStates.set(connectionId, {
    seed: null,
    currentState: null,
    turnHistory: []
  })

  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data.toString())
      const state = connectionStates.get(connectionId)

      if (message.type === 'init') {
        state.seed = message.seed
        state.currentState = structuredClone(message.seed)
        console.log('Initialized state for connection', connectionId)
        return
      }

      if (message.type === 'turn') {
        const { turnId, playerInput, activeMode, focusNpc } = message

        state.turnHistory.push({
          turnId,
          playerInput,
          timestamp: Date.now()
        })

        const updatedState = updateNPCState(
          state.currentState,
          playerInput,
          activeMode,
          focusNpc
        )

        state.currentState = updatedState

        const beats = generateBeats(
          updatedState,
          turnId,
          playerInput,
          activeMode,
          focusNpc
        )

        for (const beat of beats) {
          ws.send(JSON.stringify(beat) + '\n')
          await sleep(100)

          if (beat.type === 'image_prompt') {
            try {
              const imageData = await generateSceneImage(beat.prompt)
              if (imageData) {
                ws.send(JSON.stringify({
                  type: 'image_data',
                  turnId,
                  data: imageData
                }) + '\n')
              }
            } catch (err) {
              console.error('Image generation error:', err)
            }
          }
        }

        if (playerInput?.action === 'decision') {
          const reveal = calculateReveal(
            state.currentState,
            state.seed,
            playerInput.choice,
            state.turnHistory
          )
          ws.send(JSON.stringify(reveal) + '\n')
        }
      }
    } catch (err) {
      console.error('Message error:', err)
      ws.send(JSON.stringify({
        type: 'error',
        message: err.message
      }) + '\n')
    }
  })

  ws.on('close', () => {
    console.log('Client disconnected')
    connectionStates.delete(connectionId)
  })
})

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
