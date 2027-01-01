"use client";

// Short tones made in the browser, so there are no audio files to load.
import { getProgress } from "./store";

type Name = "right" | "wrong" | "tap" | "win" | "hit" | "lose";
const NOTES: Record<Name, { f: number[]; step: number; type: OscillatorType; vol: number }> = {
  right: { f: [660, 880], step: 0.08, type: "triangle", vol: 0.12 },
  wrong: { f: [220, 175], step: 0.11, type: "triangle", vol: 0.12 },
  tap: { f: [520], step: 0.03, type: "sine", vol: 0.05 },
  win: { f: [523, 659, 784, 1047], step: 0.1, type: "triangle", vol: 0.13 },
  hit: { f: [320, 140], step: 0.06, type: "square", vol: 0.05 },
  lose: { f: [392, 330, 262], step: 0.16, type: "triangle", vol: 0.1 },
};
let ctx: AudioContext | null = null;

/** `lift` raises the pitch a little, used for answer streaks. */
export function play(name: Name, lift = 0) {
  if (!getProgress().sound) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const { f, step, type, vol } = NOTES[name];
    f.forEach((freq, i) => {
      const at = ctx!.currentTime + i * step;
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = type;
      osc.frequency.value = freq * 2 ** (Math.min(lift, 10) / 12);
      gain.gain.setValueAtTime(vol, at);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + step * 2.4);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(at);
      osc.stop(at + step * 2.5);
    });
  } catch {
    /* no audio available */
  }
}
