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
