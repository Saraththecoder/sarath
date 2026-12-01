export type FeedbackKind = "hover" | "click" | "switch" | "send" | "success" | "error";

export const SOUND_STORAGE_KEY = "portfolio-sound-enabled";
export const HAPTIC_STORAGE_KEY = "portfolio-haptic-enabled";

let audioCtx: AudioContext | null = null;
let lastHoverAt = 0;
let lastActionAt = 0;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  getCtx();
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== "false";
  } catch {
    return true;
  }
}

export function isHapticEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(HAPTIC_STORAGE_KEY) !== "false";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean) {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage restrictions
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("portfolio-feedback-settings"));
  }
}

export function setHapticEnabled(enabled: boolean) {
  try {
    localStorage.setItem(HAPTIC_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage restrictions
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("portfolio-feedback-settings"));
  }
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0
) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.01);
}

export function playSound(kind: FeedbackKind) {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") return;

  switch (kind) {
    case "hover":
      playTone(ctx, 920, 620, 0.022, "sine", 0.018);
      break;
    case "click":
      playTone(ctx, 540, 190, 0.032, "triangle", 0.055);
      break;
    case "switch":
      playTone(ctx, 460, 680, 0.045, "sine", 0.05);
      playTone(ctx, 680, 920, 0.055, "sine", 0.04, 0.035);
      break;
    case "send":
      playTone(ctx, 520, 880, 0.06, "triangle", 0.055);
      playTone(ctx, 880, 1180, 0.06, "sine", 0.04, 0.045);
      break;
    case "success":
      playTone(ctx, 523.25, 523.25, 0.08, "sine", 0.05, 0);
      playTone(ctx, 659.25, 659.25, 0.08, "sine", 0.05, 0.06);
      playTone(ctx, 783.99, 783.99, 0.14, "sine", 0.055, 0.12);
      break;
    case "error":
      playTone(ctx, 210, 150, 0.08, "sawtooth", 0.045, 0);
      playTone(ctx, 175, 120, 0.1, "sawtooth", 0.045, 0.09);
      break;
  }
}

const HAPTIC_PATTERNS: Record<Exclude<FeedbackKind, "hover">, number | number[]> = {
  click: 10,
  switch: 14,
  send: [10, 22, 12],
  success: [12, 28, 18],
  error: [25, 30, 25],
};

export function triggerHaptic(kind: FeedbackKind) {
  if (kind === "hover" || !isHapticEnabled()) return;
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(HAPTIC_PATTERNS[kind]);
  } catch {
    // ignore unsupported environments
  }
}

/**
 * Plays synthesized UI sound and triggers haptic vibration.
 * Automatically throttles hover ticks and prevents duplicate click feedback when
 * a component fires an explicit semantic event.
 */
export function playFeedback(kind: FeedbackKind, fromGlobalListener = false) {
  const now = Date.now();

  if (kind === "hover") {
    if (now - lastHoverAt < 75) return;
    lastHoverAt = now;
    playSound("hover");
    return;
  }

  if (fromGlobalListener && now - lastActionAt < 60) {
    return;
  }
  lastActionAt = now;

  playSound(kind);
  triggerHaptic(kind);
}
