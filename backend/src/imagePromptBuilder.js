const NPC_DESCRIPTIONS = {
  ceo: 'a poised Asian woman in her 50s, silver-streaked hair, dark blazer',
  cfo: 'a heavyset white man in his 60s, round glasses, grey suit, slightly sweating',
  cto: 'a Korean woman in her 40s, sharp bob haircut, minimalist black outfit',
}

export function buildImagePrompt(state, speakingNpc, dialogue) {
  const npc = state.npcs[speakingNpc]
  const stability = state.world.merger_stability
  const deception = npc?.emotional_state?.deception || 0
  const fear = npc?.emotional_state?.fear || 0

  const speaker = NPC_DESCRIPTIONS[speakingNpc] || 'a corporate executive'
  const tension = deception > 0.6 ? 'tense, evasive body language' :
                  fear > 0.5 ? 'visibly stressed expression' : 'composed professional demeanor'
  const lighting = stability < 0.5 ? 'harsh dramatic lighting' : 'cool corporate office lighting'

  return `Cinematic still: ${speaker}, ${tension}, seated at a dark boardroom table, ${lighting}, other executives blurred in background, shallow depth of field, photorealistic, dark color palette with purple and teal accents, no text, no labels`
}
