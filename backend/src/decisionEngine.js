export function calculateReveal(currentState, seedState, decision, turnHistory) {
  let score = {
    accuracyBonus: 0,
    timingBonus: 0,
    confidenceScore: 0,
    total: 0
  }

  const highDeceptionNPC = Object.entries(seedState.npcs)
    .sort((a, b) => b[1].emotional_state.deception - a[1].emotional_state.deception)[0][0]

  if (decision === 'block' && highDeceptionNPC === 'cfo') {
    score.accuracyBonus = 40
  } else if (decision === 'delay') {
    score.accuracyBonus = 25
  } else {
    score.accuracyBonus = 10
  }

  const turnCount = turnHistory.length
  if (turnCount <= 5) {
    score.timingBonus = 20
  } else if (turnCount <= 8) {
    score.timingBonus = 10
  }

  const mindreadCount = turnHistory.filter(t =>
    t.playerInput?.action === 'mindread'
  ).length

  score.confidenceScore = Math.min(30, mindreadCount * 10)

  score.total = score.accuracyBonus + score.timingBonus + score.confidenceScore

  return {
    type: 'reveal',
    decision,
    truth: seedState,
    score
  }
}
