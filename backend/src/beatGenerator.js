import { buildImagePrompt } from './imagePromptBuilder.js'

const dialogueTemplates = {
  ceo: [
    "The strategic value here is undeniable. We need to act decisively.",
    "I've reviewed the projections. This merger positions us for long-term growth.",
    "Let's not lose sight of the bigger picture here.",
    "Time is of the essence. The market won't wait."
  ],
  cfo: [
    "The financials are solid. I've run the numbers multiple times.",
    "Our due diligence process has been thorough.",
    "The balance sheet looks strong, all things considered.",
    "We've accounted for all material risks."
  ],
  cto: [
    "The technical integration is feasible. My team is ready.",
    "We've identified synergies in the tech stack.",
    "There will be challenges, but nothing we can't handle.",
    "The infrastructure can scale to support this."
  ]
}

export function generateBeats(state, turnId, playerInput, activeMode, focusNpc) {
  const beats = []
  const ts = Date.now()

  if (activeMode === 'mindread' && focusNpc) {
    const npc = state.npcs[focusNpc]

    beats.push({
      type: 'thought',
      turnId,
      npc: focusNpc,
      ts,
      signal: {
        surfaceSignal: getDeceptionSignal(npc),
        fear: npc.emotional_state.fear,
        deceptionSignal: npc.emotional_state.deception,
        leakQuality: npc.emotional_state.deception > 0.6 ? 'clear' :
                     npc.emotional_state.deception > 0.3 ? 'moderate' : 'noisy'
      }
    })

    beats.push({
      type: 'reasoning_summary',
      turnId,
      npc: focusNpc,
      summary: getReasoningSummary(npc, focusNpc)
    })

    return beats
  }

  const speakingNpc = selectSpeaker(state, playerInput)
  const dialogue = selectDialogue(speakingNpc, state.npcs[speakingNpc])

  beats.push({
    type: 'dialogue',
    turnId,
    id: `dialogue_${ts}`,
    ts,
    npc: speakingNpc,
    text: dialogue
  })

  const npc = state.npcs[speakingNpc]
  beats.push({
    type: 'thought',
    turnId,
    npc: speakingNpc,
    ts: ts + 500,
    signal: {
      surfaceSignal: getDeceptionSignal(npc),
      fear: npc.emotional_state.fear,
      deceptionSignal: npc.emotional_state.deception,
      leakQuality: 'noisy'
    }
  })

  beats.push({
    type: 'ui_patch',
    turnId,
    ops: [
      { op: 'replace', path: '/world/merger_stability', value: state.world.merger_stability },
      { op: 'replace', path: `/npcs/${speakingNpc}/emotional_state/fear`, value: npc.emotional_state.fear },
      { op: 'replace', path: `/npcs/${speakingNpc}/emotional_state/confidence`, value: npc.emotional_state.confidence }
    ]
  })

  const imagePrompt = buildImagePrompt(state, speakingNpc, dialogue)
  beats.push({
    type: 'image_prompt',
    turnId,
    prompt: imagePrompt
  })

  beats.push({
    type: 'reasoning_summary',
    turnId,
    npc: speakingNpc,
    summary: getReasoningSummary(npc, speakingNpc)
  })

  return beats
}

function selectSpeaker(state, playerInput) {
  const npcs = Object.keys(state.npcs)
  return npcs[Math.floor(Math.random() * npcs.length)]
}

function selectDialogue(npcId, npc) {
  const templates = dialogueTemplates[npcId] || []
  return templates[Math.floor(Math.random() * templates.length)] || "I agree with the assessment."
}

function getDeceptionSignal(npc) {
  if (npc.emotional_state.deception > 0.6) {
    return "Deflection and avoidance patterns detected"
  } else if (npc.emotional_state.deception > 0.3) {
    return "Careful word choice, measured responses"
  }
  return "Straightforward communication"
}

function getReasoningSummary(npc, npcId) {
  const objective = npc.hidden_objectives?.[0]?.goal || "Unknown objective"
  const deception = npc.emotional_state.deception

  if (deception > 0.6) {
    return `${npc.name} shows high deception signals. Hidden agenda: ${objective}`
  } else if (deception > 0.3) {
    return `${npc.name} is being somewhat guarded. Possible concern: ${objective}`
  }
  return `${npc.name} appears forthcoming but may have unstated priorities.`
}
