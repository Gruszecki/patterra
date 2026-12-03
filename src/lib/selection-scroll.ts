/** Swipes select an endpoint, never an intermediate resting position. */
export function selectionScrollTarget(deltaX: number, current: number, maximum: number): number {
  const end = Math.max(0, maximum);
  if (deltaX < -3) return end;
  if (deltaX > 3) return 0;
  return current < end / 2 ? 0 : end;
}