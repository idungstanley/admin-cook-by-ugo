/**
 * Order sounds made in the browser, so there are no audio files to load. Browsers only allow
 * sound after someone has tapped the page, so one shared context is unlocked on the first tap.
 */

let context: AudioContext | null = null

const audio = () => {
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

/** Call once at start-up. The first tap or key press anywhere unlocks sound for the session. */
export const unlockAudioOnFirstTap = () => {
  const unlock = () => {
    audio()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

const tone = (frequency: number, start: number, length: number, volume: number) => {
  const ctx = audio()
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = 'square'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01)
  gain.gain.setValueAtTime(volume, start + length - 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + length)
}

/** A loud, phone-like double ring, about a second and a half long. */
export const playOrderRing = () => {
  const start = audio().currentTime + 0.02
  for (let burst = 0; burst < 2; burst += 1) {
    for (let pulse = 0; pulse < 6; pulse += 1) {
      const at = start + burst * 0.8 + pulse * 0.1
      tone(pulse % 2 ? 1100 : 880, at, 0.09, 0.35)
    }
  }
}

/** The short, quiet chime for smaller updates. */
export const playOrderChime = () => {
  const start = audio().currentTime + 0.02
  tone(660, start, 0.16, 0.15)
  tone(880, start + 0.16, 0.16, 0.15)
}
