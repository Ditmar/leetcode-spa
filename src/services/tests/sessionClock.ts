/** Server remainingTime is authoritative; wall-clock changes cannot extend it. */
export function createSessionClock(
  remainingTime: number,
  requestStarted: number,
  responseReceived: number,
  now: () => number = () => performance.now()
): () => number {
  if (
    !Number.isFinite(remainingTime) ||
    remainingTime < 0 ||
    !Number.isFinite(requestStarted) ||
    !Number.isFinite(responseReceived) ||
    responseReceived < requestStarted
  )
    throw new Error('Invalid server timing');
  // Subtract the full round-trip conservatively instead of assuming equal latency.
  const budget = Math.max(0, remainingTime * 1000 - (responseReceived - requestStarted));
  return () => Math.max(0, Math.ceil((budget - Math.max(0, now() - responseReceived)) / 1000));
}
