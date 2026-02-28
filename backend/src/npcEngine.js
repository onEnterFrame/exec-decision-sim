export function updateNPCState(currentState, playerInput, activeMode, focusNpc) {
  const newState = structuredClone(currentState)

  const npcIds = Object.keys(newState.npcs)

  for (const npcId of npcIds) {
    const npc = newState.npcs[npcId]

    if (activeMode === 'mindread' && focusNpc === npcId) {
      npc.emotional_state.fear = Math.min(1.0, npc.emotional_state.fear + 0.08)
      npc.belief_model.believes_player_suspects_them = Math.min(
        1.0,
        npc.belief_model.believes_player_suspects_them + 0.15
      )
    }

    const suspicionIncrease = Math.random() * 0.05
    npc.belief_model.believes_player_suspects_them = Math.min(
      1.0,
      npc.belief_model.believes_player_suspects_them + suspicionIncrease
    )

    const fearDrift = (Math.random() - 0.5) * 0.04
    npc.emotional_state.fear = Math.max(0, Math.min(1, npc.emotional_state.fear + fearDrift))

    const confidenceDrift = (Math.random() - 0.5) * 0.03
    npc.emotional_state.confidence = Math.max(0, Math.min(1, npc.emotional_state.confidence + confidenceDrift))

    if (npc.emotional_state.deception > 0.5 && Math.random() > 0.7) {
      npc.emotional_state.deception = Math.max(0, npc.emotional_state.deception - 0.02)
    }
  }

  const avgTension = npcIds.reduce((sum, id) => {
    return sum + newState.npcs[id].emotional_state.fear
  }, 0) / npcIds.length

  const stabilityDrift = (0.5 - avgTension) * 0.05
  newState.world.merger_stability = Math.max(0.3, Math.min(1.0, newState.world.merger_stability + stabilityDrift))

  return newState
}
