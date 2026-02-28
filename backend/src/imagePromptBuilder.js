export function buildImagePrompt(state, speakingNpc, dialogue) {
  const npc = state.npcs[speakingNpc]
  const stability = state.world.merger_stability

  const atmosphere = stability > 0.7 ? 'professional and calm' :
                     stability > 0.5 ? 'tense with underlying concern' :
                     'highly stressed and confrontational'

  const npcMood = npc.emotional_state.fear > 0.6 ? 'visibly anxious' :
                  npc.emotional_state.confidence > 0.7 ? 'confident and assertive' :
                  'measured and cautious'

  return `Executive boardroom scene, ${atmosphere} atmosphere. ${npc.name} (${npc.role}) is ${npcMood} while speaking. Modern corporate setting with large windows, polished table. Photorealistic, professional lighting, business photography style.`
}
