/** Compare the actual chart bitmap with its viewport, allowing pixel rounding. */
export function isPatternClipped(width: number, height: number, viewportWidth: number, viewportHeight: number) {
  return width > viewportWidth + 1 || height > viewportHeight + 1;
}

/** Automatic changes happen only when crossing the fit boundary; manual choices survive editing and further zoom. */
export function nextJoystickVisibility(enabled: boolean, previouslyClipped: boolean | null, clipped: boolean) {
  return previouslyClipped === clipped ? enabled : clipped;
}