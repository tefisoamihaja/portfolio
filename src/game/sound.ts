// Petits effets sonores 8-bit générés à la volée (aucun fichier audio)
let ctx: AudioContext | null = null

function tone(freq: number, dur: number, type: OscillatorType = 'square', delay = 0, volume = 0.05) {
  try {
    if (!ctx) ctx = new AudioContext()
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    gain.gain.setValueAtTime(volume, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + dur)
  } catch {
    /* audio indisponible */
  }
}

export const sfx = {
  hover: () => tone(880, 0.04),
  select: () => {
    tone(523, 0.07)
    tone(784, 0.1, 'square', 0.07)
  },
  open: () => tone(392, 0.12, 'triangle'),
  achievement: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', i * 0.09)),
  type: () => tone(1200 + Math.random() * 200, 0.015),
  // Fanfare de quête accomplie : montée rapide, accord tenu, puis scintillement
  questComplete: () => {
    ;[392, 523, 659, 784].forEach((f, i) => tone(f, 0.12, 'square', i * 0.08, 0.04))
    ;[523, 659, 784, 1046].forEach((f) => tone(f, 0.9, 'triangle', 0.36, 0.05))
    ;[2093, 2637, 3136].forEach((f, i) => tone(f, 0.12, 'sine', 0.55 + i * 0.09, 0.03))
  },
}
