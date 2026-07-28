export function getTimeboxPhase(startedAt: number, limitMinutes: number, now = Date.now()) {
  const elapsed = now - startedAt;
  const limit = limitMinutes * 60 * 1000;
  if (elapsed >= limit) return "finish" as const;
  if (elapsed >= limit * 0.8) return "wrap-up" as const;
  return "play" as const;
}
