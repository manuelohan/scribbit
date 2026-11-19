/**
 * The gate opens one grown-ups visit. Gated screens check `gatePassedRecently()`
 * and send the child back to the gate if they arrived another way (deep link, back stack).
 */
let passedAt = 0;
const WINDOW_MS = 10 * 60 * 1000;

export function passGate(now = Date.now()) {
  passedAt = now;
}

export function closeGate() {
  passedAt = 0;
}

export function gatePassedRecently(now = Date.now()): boolean {
  return passedAt > 0 && now - passedAt < WINDOW_MS;
}
