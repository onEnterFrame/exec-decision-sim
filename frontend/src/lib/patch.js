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
