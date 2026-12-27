let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

type ToneType = 'sine' | 'square' | 'triangle' | 'sawtooth';

function playTone(
  frequency: number,
  duration: number,
  type: ToneType = 'sine',
  volume = 0.08,
  slideTo?: number,
  enabled = true
) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context errors on restricted autoplay environments
  }
}

export const gameAudio = {
  shoot(enabled: boolean) {
    playTone(620, 0.08, 'triangle', 0.05, 190, enabled);
  },
  score(enabled: boolean) {
    playTone(520, 0.09, 'sine', 0.06, 780, enabled);
  },
  hit(enabled: boolean) {
    playTone(180, 0.12, 'sawtooth', 0.07, 65, enabled);
  },
  bounce(enabled: boolean) {
    playTone(360, 0.06, 'triangle', 0.05, 440, enabled);
  },
  jump(enabled: boolean) {
    playTone(310, 0.09, 'sine', 0.05, 580, enabled);
  },
  click(enabled: boolean) {
    playTone(460, 0.05, 'sine', 0.04, 520, enabled);
  },
  win(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.12, 'triangle', 0.07, undefined, true);
    setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.07, undefined, true), 90);
    setTimeout(() => playTone(783.99, 0.24, 'triangle', 0.08, undefined, true), 180);
  },
  gameOver(enabled: boolean) {
    if (!enabled) return;
    playTone(260, 0.16, 'sawtooth', 0.06, 170, true);
    setTimeout(() => playTone(185, 0.26, 'sawtooth', 0.06, 95, true), 130);
  },
};
