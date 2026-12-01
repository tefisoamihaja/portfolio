// Musique de fond « RPG calme » générée à la volée (aucun fichier audio).
// Boucle de 8 mesures en fa majeur, ~70 BPM : nappe douce, basse, arpège et petite mélodie de flûte,
// le tout passé dans un écho léger. La mélodie ne joue qu'une boucle sur deux pour laisser respirer.

const BPM = 70
const STEP = 60 / BPM / 2 // durée d'une croche (s)
const STEPS = 64 // 8 mesures × 8 croches
const VOLUME = 0.55 // volume général de la musique (avant la nappe de chaque voix)

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

// Accords (notes MIDI) : F, C/E, Dm, B♭, F, C, B♭, C
const CHORDS: number[][] = [
  [53, 57, 60],
  [52, 55, 60],
  [50, 53, 57],
  [46, 50, 53],
  [53, 57, 60],
  [48, 52, 55],
  [46, 50, 53],
  [48, 52, 55],
]

// Mélodie : [croche de départ, note MIDI, durée en croches]
const MELODY: [number, number, number][] = [
  [0, 72, 3], [3, 69, 1], [4, 77, 4],
  [8, 76, 3], [11, 74, 1], [12, 72, 4],
  [16, 74, 2], [18, 77, 2], [20, 81, 4],
  [24, 79, 3], [27, 77, 1], [28, 74, 4],
  [32, 72, 3], [35, 74, 1], [36, 77, 4],
  [40, 79, 2], [42, 76, 2], [44, 72, 4],
  [48, 74, 3], [51, 77, 1], [52, 74, 2], [54, 70, 2],
  [56, 72, 8],
]

// Arpège : indices dans [fondamentale, quinte, octave, dixième]
const ARP = [0, 1, 2, 3, 2, 1, 2, 1]

let ctx: AudioContext | null = null
let master: GainNode | null = null
let fx: GainNode | null = null // entrée de l'écho
let timer: number | null = null
let step = 0
let loop = 0
let nextTime = 0
let playing = false

function setup() {
  if (ctx) return
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  // Adoucit l'ensemble
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2600
  master.connect(lp).connect(ctx.destination)

  // Écho léger avec réinjection filtrée
  fx = ctx.createGain()
  fx.gain.value = 0.35
  const delay = ctx.createDelay(2)
  delay.delayTime.value = STEP * 3
  const fb = ctx.createGain()
  fb.gain.value = 0.38
  const dampen = ctx.createBiquadFilter()
  dampen.type = 'lowpass'
  dampen.frequency.value = 1800
  fx.connect(delay)
  delay.connect(dampen).connect(fb).connect(delay)
  dampen.connect(master)
}

/** Une note avec enveloppe douce */
function voice(
  freq: number,
  t: number,
  dur: number,
  { type = 'sine' as OscillatorType, vol = 0.03, attack = 0.02, release = 0.4, send = 0, detune = 0, vibrato = 0 } = {},
) {
  if (!ctx || !master || !fx) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  osc.detune.value = detune
  if (vibrato) {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.value = 5
    depth.gain.setValueAtTime(0, t)
    depth.gain.linearRampToValueAtTime(vibrato, t + Math.min(0.4, dur))
    lfo.connect(depth).connect(osc.detune)
    lfo.start(t)
    lfo.stop(t + dur + release)
  }
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + attack)
  g.gain.setValueAtTime(vol, t + Math.max(attack, dur - 0.01))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + release)
  osc.connect(g)
  g.connect(master)
  if (send) {
    const s = ctx.createGain()
    s.gain.value = send
    g.connect(s).connect(fx)
  }
  osc.start(t)
  osc.stop(t + dur + release + 0.05)
}

function scheduleStep(s: number, t: number) {
  const bar = Math.floor(s / 8)
  const inBar = s % 8
  const chord = CHORDS[bar]

  if (inBar === 0) {
    const barDur = STEP * 8
    // Nappe : chaque note de l'accord, deux oscillateurs légèrement désaccordés
    chord.forEach((n) => {
      voice(midi(n + 12), t, barDur, { type: 'triangle', vol: 0.012, attack: 1.2, release: 1.6, detune: -6 })
      voice(midi(n + 12), t, barDur, { type: 'sine', vol: 0.014, attack: 1.2, release: 1.6, detune: 6 })
    })
    // Basse
    voice(midi(chord[0] - 12), t, barDur * 0.9, { type: 'sine', vol: 0.05, attack: 0.08, release: 0.8 })
  }

  // Arpège (sur chaque croche)
  const tones = [chord[0] + 12, chord[2] + 12, chord[0] + 24, chord[1] + 24]
  voice(midi(tones[ARP[inBar]]), t, STEP * 0.6, { type: 'triangle', vol: 0.018, attack: 0.01, release: 0.5, send: 0.6 })

  // Mélodie, une boucle sur deux
  if (loop % 2 === 1) {
    for (const [start, note, len] of MELODY) {
      if (start === s) {
        voice(midi(note), t, STEP * len * 0.95, { type: 'sine', vol: 0.032, attack: 0.06, release: 0.6, send: 0.8, vibrato: 8 })
      }
    }
  }
}

function tick() {
  if (!ctx) return
  // Planifie tout ce qui tombe dans la seconde à venir
  while (nextTime < ctx.currentTime + 1) {
    scheduleStep(step, nextTime)
    nextTime += STEP
    step++
    if (step === STEPS) {
      step = 0
      loop++
    }
  }
}

function resumeOnGesture() {
  const resume = () => {
    if (playing) ctx?.resume()
    window.removeEventListener('pointerdown', resume)
    window.removeEventListener('keydown', resume)
  }
  window.addEventListener('pointerdown', resume)
  window.addEventListener('keydown', resume)
}

function onVisibility() {
  if (!ctx || !playing) return
  if (document.hidden) ctx.suspend()
  else ctx.resume()
}

export const music = {
  start() {
    try {
      setup()
      if (!ctx || !master || playing) return
      playing = true
      // Le navigateur bloque le son tant qu'il n'y a pas eu de clic : on reprend au premier geste
      if (ctx.state === 'suspended') {
        ctx.resume()
        resumeOnGesture()
      }
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(master.gain.value, now)
      master.gain.linearRampToValueAtTime(VOLUME, now + 3)
      if (timer === null) {
        nextTime = now + 0.1
        step = 0
        loop = 0
        timer = window.setInterval(tick, 200)
        tick()
      }
      document.addEventListener('visibilitychange', onVisibility)
    } catch {
      /* audio indisponible */
    }
  },
  stop() {
    if (!ctx || !master || !playing) return
    playing = false
    document.removeEventListener('visibilitychange', onVisibility)
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(master.gain.value, now)
    master.gain.linearRampToValueAtTime(0, now + 1.2)
    window.setTimeout(() => {
      if (playing) return
      if (timer !== null) window.clearInterval(timer)
      timer = null
    }, 1300)
  },
}
