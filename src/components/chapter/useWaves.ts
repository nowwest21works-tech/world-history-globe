"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** 波の音（音声ファイルは使わず、その場で合成する） */
export function useWaves() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const stop = useCallback(() => {
    void ctx.current?.close().catch(() => {});
    ctx.current = null;
    setOn(false);
  }, []);
  const toggle = useCallback(() => {
    if (ctx.current) return stop();
    try {
      const c = new AudioContext();
      const n = c.sampleRate * 4;
      const b = c.createBuffer(1, n, c.sampleRate);
      const d = b.getChannelData(0);
      let last = 0;
      for (let i = 0; i < n; i++) d[i] = (last = last * 0.97 + (Math.random() * 2 - 1) * 0.06) * 3;
      const s = c.createBufferSource();
      s.buffer = b;
      s.loop = true;
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 900;
      const g = c.createGain();
      g.gain.value = 0.16;
      // 寄せては返す：約8秒と約11秒のゆれを重ねる
      for (const [hz, a] of [[0.125, 0.09], [0.09, 0.05]] as const) {
        const o = c.createOscillator();
        const og = c.createGain();
        o.frequency.value = hz;
        og.gain.value = a;
        o.connect(og).connect(g.gain);
        o.start();
      }
      s.connect(f).connect(g).connect(c.destination);
      s.start();
      void c.resume().catch(() => {});
      ctx.current = c;
      setOn(true);
    } catch {
      setOn(false);
    }
  }, [stop]);
  useEffect(() => stop, [stop]);
  return { on, toggle, stop };
}
