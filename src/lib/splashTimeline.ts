/** Frame cues shared by the rendered 30 fps shot and the autoplay-safe plates. */
export const SPLASH_DURATION = 5000;
export const PORTRAIT_QUERY = "(max-aspect-ratio: 1/1)";

export function splashPhase(ms: number) {
  if (ms < 1180) return "arrival";
  if (ms < 2700) return "opening";
  if (ms < 4600) return "reveal";
  return "handoff";
}
