import type { Outcome } from "./math-roulette";

type Note = readonly [frequency: number, duration: number, volume: number, delay?: number, wave?: OscillatorType];
type Cue = Outcome | "focus" | "ready" | "confirm" | "erase" | number;

const pitches = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988];
const cues: Record<Exclude<Cue, number>, readonly Note[]> = {
  focus: [[392, .14, .055], [587, .17, .06, .11], [784, .18, .055, .23, "sine"]],
  ready: [[1047, .12, .065, 0, "sine"]],
  confirm: [[587, .07, .07], [784, .09, .065, .045]],
  erase: [[330, .09, .065], [247, .10, .045, .035]],
  CORRECT: [[523, .18, .11], [659, .18, .10, .08], [784, .22, .10, .16], [1047, .35, .11, .25], [784, .28, .045, .25, "sine"]],
  INCORRECT: [[415, .14, .095], [311, .17, .085, .11], [247, .22, .06, .2, "sine"]],
  TIMEOUT: [[440, .12, .09], [440, .12, .09, .16], [294, .3, .085, .32]],
};

function note(context: AudioContext, [frequency, duration, volume, delay = 0, wave = "triangle"]: Note) {
  const start = context.currentTime + delay;
  const tone = context.createOscillator();
  const gain = context.createGain();
  tone.type = wave;
  tone.frequency.value = frequency;
  gain.gain.setValueAtTime(.001, start);
  gain.gain.linearRampToValueAtTime(volume, start + .005);
  gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  tone.connect(gain).connect(context.destination);
  tone.start(start);
  tone.stop(start + duration);
}

export function rouletteTick(context: AudioContext, frequency: number) {
  if (context.state === "running") note(context, [frequency, .042, .07]);
}

export function rouletteSound(context: AudioContext, cue: Cue) {
  if (context.state !== "running") return;
  if (typeof cue === "number") note(context, [pitches[cue], .095, .072]);
  else cues[cue].forEach(item => note(context, item));
}
