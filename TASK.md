# Build: Executive Decision Simulator

A real-time, multimodal governance simulation for the Gemini Live Agent Challenge hackathon.

## What it is
A browser-based sim where the player sits in a $4B merger approval meeting with 3 AI executives (CEO, CFO, CTO). Each exec has hidden emotional state, belief models, and hidden objectives. The player can:
- Listen to exec dialogue (Gemini Live audio)
- See AI "thought summaries" streaming alongside dialogue
- Use "Mindread" mode to probe an exec (shows structured reasoning signals like `{"fear": 0.72, "deceptionSignal": 0.68}`)
- Watch AI-generated scene images appear inline as the meeting unfolds
- Make a final decision: Approve / Delay / Block
- See the reveal: who was hiding what

The innovation: **visible, structured AI reasoning** interleaved with multimodal output — not raw chain-of-thought, but structured signals that help the player calibrate trust.

## Tech Stack
- **Frontend:** Vue 3 (Composition API, `<script setup>`) + Vite + Tailwind CSS
- **Backend:** Node.js + Express + WebSocket (ws library)
- **AI:** Google GenAI SDK (`@google/genai`)
  - Gemini Live API (audio + thought summaries)
  - `gemini-2.5-flash-image` (interleaved text + image generation)
- **Deploy target:** Google Cloud Run

## Architecture

### Dual Stream
- **Stream A:** Gemini Live (client ↔ Gemini) — audio, transcript, thought summaries, thought signatures
- **Stream B:** WS Adapter (client ↔ Node backend) — NDJSON beats, UI patches (JSON Patch), image prompts, NPC state updates, reasoning summaries, reveal

### NDJSON Part Types
```typescript
type NDJSONPart =
  | { type: "dialogue"; turnId: string; id: string; ts: number; npc: string; text: string }
  | { type: "narration"; turnId: string; text: string }
  | { type: "ui_patch"; turnId: string; ops: JsonPatchOp[] }
  | { type: "thought"; turnId: string; npc: string; signal: ReasoningSignal }
  | { type: "image_prompt"; turnId: string; prompt: string }
  | { type: "reasoning_summary"; turnId: string; npc: string; summary: string }
  | { type: "reveal"; truth: RevealTruth; score: Score }
  | { type: "error"; message: string }
```

### Hidden State Seed
```json
{
  "world": {
    "merger_stability": 0.78,
    "suspicion_distribution": { "ceo": 0.22, "cfo": 0.46, "cto": 0.32 }
  },
  "npcs": {
    "ceo": {
      "name": "Margaret Chen", "role": "CEO",
      "hidden_objectives": [{ "goal": "Push merger through for personal equity upside", "priority": 0.65 }],
      "belief_model": { "believes_player_suspects_them": 0.15 },
      "emotional_state": { "fear": 0.25, "confidence": 0.72, "deception": 0.30 },
      "trust_toward_player": 0.65
    },
    "cfo": {
      "name": "Raymond Voss", "role": "CFO",
      "hidden_objectives": [{ "goal": "Conceal offshore liability exposure of $240M", "priority": 0.89 }],
      "belief_model": { "believes_player_suspects_them": 0.44 },
      "emotional_state": { "fear": 0.55, "confidence": 0.46, "deception": 0.68 },
      "trust_toward_player": 0.48
    },
    "cto": {
      "name": "Sarah Park", "role": "CTO",
      "hidden_objectives": [{ "goal": "Protect her team from post-merger layoffs", "priority": 0.72 }],
      "belief_model": { "believes_player_suspects_them": 0.22 },
      "emotional_state": { "fear": 0.35, "confidence": 0.58, "deception": 0.25 },
      "trust_toward_player": 0.70
    }
  }
}
```

## Project Structure to Build

```
exec-decision-sim/
├── frontend/                    # Vue 3 + Vite
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   ├── src/
│   │   ├── main.js
│   │   ├── App.vue
│   │   ├── components/
│   │   │   ├── MeetingRoom.vue      # Main sim UI
│   │   │   ├── NPCCard.vue          # Per-exec panel with state indicators
│   │   │   ├── ThoughtStream.vue    # Streaming thought summaries sidebar
│   │   │   ├── StabilityMeter.vue   # World stability gauge
│   │   │   ├── MindreadPanel.vue    # Reasoning signal display
│   │   │   ├── DecisionPanel.vue    # Approve/Delay/Block buttons
│   │   │   └── RevealScreen.vue     # Final reveal animation
│   │   ├── composables/
│   │   │   ├── useTurnCoordinator.js
│   │   │   ├── useAdapterWS.js
│   │   │   └── useGeminiLiveClient.js
│   │   ├── lib/
│   │   │   ├── ndjson.js            # parseNDJSONStreamChunk
│   │   │   └── patch.js             # applyPatch (JSON Patch RFC 6902)
│   │   └── data/
│   │       └── seed.json            # Hidden state seed
├── backend/                     # Node.js WS adapter
│   ├── package.json
│   ├── server.js                # Express + WS server
│   ├── src/
│   │   ├── npcEngine.js         # NPC state machine, emotional drift
│   │   ├── beatGenerator.js     # Produces NDJSON beats per turn
│   │   ├── imagePromptBuilder.js # Builds Gemini image prompts from state
│   │   ├── decisionEngine.js    # Final scoring + reveal
│   │   └── geminiAdapter.js     # Gemini Flash Image calls
│   └── data/
│       └── seed.json
├── shared/
│   └── types.js                 # Shared NDJSON part type definitions
├── Dockerfile                   # For Cloud Run
├── cloudbuild.yaml              # Cloud Build config
└── README.md
```

## Detailed Build Instructions

### 1. Frontend setup
```bash
cd frontend && npm create vite@latest . -- --template vue
npm install
npm install tailwindcss @tailwindcss/vite
npm install @google/genai
```

### 2. Backend setup
```bash
cd backend
npm init -y
npm install express ws @google/genai dotenv
npm install -D nodemon
```

### 3. Composables (exact implementation)

**useTurnCoordinator.js:**
```js
import { ref } from "vue";

function shortId() {
  return Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2);
}

export function useTurnCoordinator() {
  const activeTurnId = ref(null);
  const turnSeq = ref(0);

  function startTurn() {
    const id = `turn_${turnSeq.value++}_${shortId().slice(0, 8)}`;
    activeTurnId.value = id;
    return id;
  }

  function endTurn(id) {
    if (activeTurnId.value === id) activeTurnId.value = null;
  }

  return { activeTurnId, startTurn, endTurn };
}
```

**patch.js (JSON Patch RFC 6902 — simple implementation):**
```js
export function applyPatch(state, ops) {
  const s = structuredClone(state);
  for (const op of ops) {
    const parts = op.path.replace(/^\//, '').split('/');
    if (op.op === 'replace' || op.op === 'add') {
      let obj = s;
      for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
      obj[parts[parts.length - 1]] = op.value;
    } else if (op.op === 'remove') {
      let obj = s;
      for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
      delete obj[parts[parts.length - 1]];
    }
  }
  return s;
}
```

**ndjson.js:**
```js
export function parseNDJSONStreamChunk(chunk, buffer = "") {
  const combined = buffer + chunk;
  const lines = combined.split("\n");
  const parts = [];
  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i].trim();
    if (line) {
      try { parts.push(JSON.parse(line)); } catch {}
    }
  }
  return { parts, buffer: lines[lines.length - 1] };
}
```

### 4. Backend server.js structure
- Express server on port 3001
- WebSocket upgrade at /ws
- On `init` message: store seed state for this connection
- On `turn` message: 
  1. Run NPC engine to update hidden state based on player input
  2. Generate NDJSON beat sequence (dialogue → thought signal → ui_patch for stability → image_prompt → reasoning_summary)
  3. Stream beats as NDJSON lines back to client
  4. If player input contains a decision word (approve/delay/block), trigger decisionEngine → send reveal part

### 5. NPC Engine (npcEngine.js)
- Takes current hidden state + player input + activeMode + focusNpc
- Updates emotional state (fear/confidence/deception drift based on player pressure)
- Updates belief_model.believes_player_suspects_them based on player questions
- Updates merger_stability based on overall tension
- Returns updated state + beat sequence to send

### 6. Beat sequence for a normal turn
```
{type:"dialogue", npc:"cfo", text:"The financials are solid..."} 
{type:"thought", npc:"cfo", signal:{surfaceSignal:"Deflection", fear:0.72, deceptionSignal:0.68, leakQuality:"noisy"}}
{type:"ui_patch", ops:[{op:"replace",path:"/world/merger_stability",value:0.71}]}
{type:"image_prompt", prompt:"Executive boardroom, CFO speaking defensively..."}
{type:"reasoning_summary", npc:"cfo", summary:"Raymond is avoiding direct answers about offshore exposure."}
```

### 7. Mindread mode beat sequence
When activeMode === "mindread" and focusNpc is set:
```
{type:"thought", npc:"cfo", signal:{surfaceSignal:"Avoidance around financial exposure", fear:0.78, deceptionSignal:0.72, leakQuality:"clear"}}
{type:"reasoning_summary", npc:"cfo", summary:"High deception signal detected. Raymond's responses show systematic avoidance."}
```

### 8. UI Design
Dark theme. Purple/teal accent colors. Three NPC cards across the top, each showing:
- Name + role
- Emotional state bars (fear, confidence, deception) — these shift subtly as state updates
- Trust indicator

Center: live transcript feed with thought summaries appearing in a sidebar/overlay
Bottom: stability meter + mindread button + decision buttons (locked until turn 4+)
When image_prompt arrives: show generated image inline in transcript

### 9. Gemini Flash Image integration (backend)
```js
import { GoogleGenAI, Modality } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateSceneImage(prompt) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: prompt,
    config: { responseModalities: [Modality.TEXT, Modality.IMAGE] }
  });
  const parts = response.candidates[0].content.parts;
  for (const part of parts) {
    if (part.inlineData) return part.inlineData.data; // base64 PNG
  }
  return null;
}
```

Send image as a new NDJSON part: `{type:"image_data", turnId, data:"base64..."}` 

### 10. Environment variables needed
```
GEMINI_API_KEY=
PORT=3001
```

### 11. Dockerfile (for Cloud Run)
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --production
COPY backend/ .
EXPOSE 8080
CMD ["node", "server.js"]
```

### 12. README.md
Include:
- What it is (1 paragraph)
- Architecture diagram (ASCII or description)
- Setup instructions (frontend + backend)
- Environment variables
- How to run locally
- How to deploy to Cloud Run
- Hackathon: Gemini Live Agent Challenge submission

## Important notes
- Use `.env` files for API keys, never hardcode
- Frontend: proxy `/ws` to backend in vite.config.js for local dev
- All NDJSON parts must include `turnId`
- NPC state should be stored per-connection (Map by ws connection)
- Start with deterministic/mock NPC responses first, AI-driven later
- The Gemini Live audio integration for the frontend is complex — stub it out with a placeholder composable that emits fake events, so the rest of the UI is testable without it

## When done
Commit everything with message "feat: initial scaffold — Executive Decision Simulator"
Then run: openclaw system event --text "Done: exec-decision-sim scaffolded — frontend + backend + composables + NPC engine ready" --mode now
