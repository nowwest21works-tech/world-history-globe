"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { assetPath } from "@/lib/assetPath";
import { useElementSize } from "@/components/globe/useElementSize";
import { MAP_H, MAP_W, paint } from "@/lib/oguruwa";

export interface Cam { x: number; y: number; /** 画面の短い辺に入る地図の幅（0..1） */ span: number }
export type Highlight = "none" | "low" | "made" | "all";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ChapterMap({ cam, camKey, sea, highlight, src: url = "/chapter/oguruwa.webp", label = "名古屋と濃尾平野の地図", children }: {
  /** 地図画像。どれも MAP_W × MAP_H。切り替えるときは key を変えて作り直す */
  src?: string;
  label?: string;
  cam: Cam;
  camKey: string;
  sea: number;
  highlight: Highlight;
  children: (at: (x: number, y: number) => { left: number; top: number }, width: number) => ReactNode;
}) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const src = useRef<Uint8ClampedArray | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [view, setView] = useState<Cam>(cam);
  const viewRef = useRef(view);
  viewRef.current = view;
  const raf = useRef(0);

  useEffect(() => {
    let off = false;
    const img = new Image();
    img.onload = () => {
      if (off) return;
      const c = document.createElement("canvas");
      c.width = MAP_W;
      c.height = MAP_H;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) return setState("error");
      g.drawImage(img, 0, 0);
      src.current = g.getImageData(0, 0, MAP_W, MAP_H).data;
      setState("ready");
    };
    img.onerror = () => !off && setState("error");
    img.src = assetPath(url);
    return () => { off = true; };
  }, [url]);

  const level = Math.round(sea * 20) / 20;
  const buf = useRef<ImageData | null>(null);
  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (!g || !src.current) return;
    buf.current ??= g.createImageData(MAP_W, MAP_H);
    paint(src.current, buf.current.data, level, highlight);
    g.putImageData(buf.current, 0, 0);
  }, [level, highlight, state]);

  // 場面が変わったら、なめらかに寄る・引く
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    if (reduced()) return setView(cam);
    const from = viewRef.current;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = clamp((t - t0) / 1100, 0, 1);
      const e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      setView({ x: from.x + (cam.x - from.x) * e, y: from.y + (cam.y - from.y) * e, span: from.span * (cam.span / from.span) ** e });
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camKey]);

  const w = size?.width ?? 0;
  const h = size?.height ?? 0;
  const px = w && h ? Math.max(Math.min(w, h) / view.span, w, (h * MAP_W) / MAP_H) : 1; // 地図全体の表示幅。余白は出さない
  const py = (px * MAP_H) / MAP_W;
  const cx = clamp(view.x * px, w / 2, px - w / 2);
  const cy = clamp(view.y * py, h / 2, py - h / 2);
  const at = (x: number, y: number) => ({ left: x * px - cx + w / 2, top: y * py - cy + h / 2 });
  const zoom = (k: number) => {
    cancelAnimationFrame(raf.current);
    setView((v) => ({ ...v, x: cx / px, y: cy / py, span: clamp(v.span * k, 0.05, 1) }));
  };
  const drag = useRef<{ x: number; y: number } | null>(null);
  const o = at(0, 0);
  return (
    <div
      ref={ref}
      className="ch-map"
      data-testid="chapter-map"
      data-state={state}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        cancelAnimationFrame(raf.current);
        drag.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        drag.current = { x: e.clientX, y: e.clientY };
        setView((v) => ({ ...v, x: clamp((cx - dx) / px, 0, 1), y: clamp((cy - dy) / py, 0, 1) }));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <canvas
        ref={canvas}
        width={MAP_W}
        height={MAP_H}
        style={{ width: px, height: py, transform: `translate(${o.left}px, ${o.top}px)` }}
        role="img"
        aria-label={label}
      />
      {w > 0 && state === "ready" && children(at, w)}
      {state !== "ready" && (
        <p className="ch-loading" role="status">
          {state === "error" ? "地図を読み込めませんでした。ページを開き直してください。" : "地図を準備しています…"}
        </p>
      )}
      <div className="ch-zoom">
        <button type="button" onClick={() => zoom(0.65)} aria-label="拡大">＋</button>
        <button type="button" onClick={() => zoom(1.5)} aria-label="縮小">−</button>
      </div>
    </div>
  );
}
