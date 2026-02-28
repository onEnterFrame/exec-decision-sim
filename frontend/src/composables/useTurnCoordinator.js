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
