# Executive Decision Simulator

A real-time, multimodal governance simulation built for the **Gemini Live Agent Challenge** hackathon.

## What It Is

An interactive browser-based simulation where you participate in a $4B merger approval meeting with 3 AI-powered executives (CEO, CFO, CTO). Each executive has hidden emotional states, belief models, and secret objectives.

**Key Features:**
- **Multimodal AI**: Real-time Gemini Live audio dialogue + AI-generated scene images
- **Structured Reasoning Signals**: Visible AI reasoning (not raw chain-of-thought) via "Mindread" mode showing structured signals like `{"fear": 0.72, "deceptionSignal": 0.68}`
- **Dynamic State Updates**: NPC emotional states drift based on your questions and pressure
- **Final Decision**: Approve / Delay / Block the merger
- **The Reveal**: See who was hiding what and how your decision stacked up

## Architecture

### Dual Stream System
- **Stream A**: Gemini Live API (client ↔ Gemini) - audio, transcripts, thought summaries
- **Stream B**: WebSocket Adapter (client ↔ Node backend) - NDJSON beats, UI state patches, NPC updates, reasoning summaries, reveals

### Tech Stack
- **Frontend**: Vue 3 (Composition API) + Vite + Tailwind CSS
- **Backend**: Node.js + Express + WebSocket (ws)
- **AI**: Google GenAI SDK (`@google/genai`)
  - Gemini Live API (audio + thought streaming)
  - `gemini-2.5-flash-image` (scene image generation)
- **Deploy**: Google Cloud Run

## Project Structure

```
exec-decision-sim/
├── frontend/               # Vue 3 + Vite app
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── composables/   # Vue composables (turn coordinator, WebSocket, Gemini Live stub)
│   │   ├── lib/           # Utilities (NDJSON parser, JSON Patch)
│   │   └── data/          # Hidden state seed
├── backend/               # Node.js WebSocket server
│   ├── src/
│   │   ├── npcEngine.js          # NPC state machine
│   │   ├── beatGenerator.js      # NDJSON beat producer
│   │   ├── imagePromptBuilder.js # Scene prompt builder
│   │   ├── decisionEngine.js     # Scoring + reveal logic
│   │   └── geminiAdapter.js      # Gemini image API
├── shared/
│   └── types.js           # Shared type definitions
├── Dockerfile             # Cloud Run container
└── cloudbuild.yaml        # Google Cloud Build config
```

## Setup

### Prerequisites
- Node.js 22+
- Google Gemini API key

### Environment Variables

Create `backend/.env`:
```
GEMINI_API_KEY=your_gemini_api_key
PORT=3001
```

### Installation

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
npm install
```

## Running Locally

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Open http://localhost:5173

## How It Works

### NDJSON Beat Types

The backend streams newline-delimited JSON "beats" to the frontend:

```typescript
type NDJSONPart =
  | { type: "dialogue"; turnId: string; npc: string; text: string; ts: number }
  | { type: "thought"; turnId: string; npc: string; signal: ReasoningSignal }
  | { type: "ui_patch"; turnId: string; ops: JsonPatchOp[] }
  | { type: "image_prompt"; turnId: string; prompt: string }
  | { type: "image_data"; turnId: string; data: string } // base64 PNG
  | { type: "reasoning_summary"; turnId: string; npc: string; summary: string }
  | { type: "reveal"; truth: RevealTruth; score: Score }
```

### NPC State Machine

Each NPC has:
- **Hidden objectives** (priority-weighted goals)
- **Belief model** (how much they think you suspect them)
- **Emotional state** (fear, confidence, deception)
- **Trust toward player**

States drift based on:
- Player pressure and questioning
- Mindread mode usage (increases NPC fear)
- Natural emotional variance

### Mindread Mode

Activating Mindread and focusing on an NPC returns high-fidelity reasoning signals:

```json
{
  "surfaceSignal": "Deflection and avoidance patterns detected",
  "fear": 0.78,
  "deceptionSignal": 0.72,
  "leakQuality": "clear"
}
```

### Scoring

Final score based on:
- **Accuracy**: Did you identify the highest-deception NPC?
- **Timing**: How many turns to decision?
- **Confidence**: Strategic use of Mindread mode

## Deployment to Google Cloud Run

```bash
gcloud builds submit --config cloudbuild.yaml
```

The backend will be deployed as a container on Cloud Run with WebSocket support.

## Development Notes

- Gemini Live audio integration is currently stubbed out in `useGeminiLiveClient.js` for UI development
- NPC responses start with deterministic templates; can be extended with LLM-driven dialogue
- Image generation requires valid `GEMINI_API_KEY` in environment

## Hackathon: Gemini Live Agent Challenge

This project showcases:
1. **Structured AI reasoning** alongside multimodal output
2. **Real-time state streaming** via NDJSON beats
3. **Interactive decision-making** with visible consequences
4. **Gemini Live API** integration (audio + thoughts)
5. **Gemini Flash Image** for contextual scene generation

The innovation: making AI reasoning **visible and structured** so users can calibrate trust in real-time, not just see raw chain-of-thought.

## License

MIT
