"use client";

import { useEffect, useRef } from "react";

const FILM_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063446_68ccfd5d-9635-4181-b37a-ae3913d6ea50.mp4";

const STILLS: { frame: number; url: string }[] = [
  {
    frame: 0,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063028_cde83321-6f22-4294-b90f-82648cc8ccf8_min.webp",
  },
  {
    frame: 121,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063121_9820d9ed-f58a-436f-a516-14f60dab80fe_min.webp",
  },
  {
    frame: 183,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063120_472f37d8-4676-4b47-92c5-c2ea2a90af2f_min.webp",
  },
  {
    frame: 264,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063120_3c689b1f-7eda-444d-980d-f3218b484a0c_min.webp",
  },
  {
    frame: 360,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063028_51cd073d-8a98-4824-86e3-5b2390afe7b8_min.webp",
  },
];

const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

const TOTAL_FRAMES = 361;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }
  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

const timeAt = makeMonotoneHermite(TIME_CURVE);
const zoomAt = makeMonotoneHermite(ZOOM_CURVE);
const panAt = makeMonotoneHermite(PAN_CURVE);

interface OverlaySpec {
  id: string;
  inFrom: number;
  inTo: number;
  outFrom: number;
  outTo: number;
}

const OVERLAYS: OverlaySpec[] = [
  { id: "s0", inFrom: -1, inTo: -0.5, outFrom: 0.3, outTo: 0.55 },
  { id: "s1", inFrom: 1.4, inTo: 1.65, outFrom: 2.05, outTo: 2.25 },
  { id: "s2", inFrom: 2.85, inTo: 3.1, outFrom: 3.55, outTo: 3.75 },
  { id: "s3", inFrom: 4.2, inTo: 4.32, outFrom: 4.55, outTo: 4.68 },
  { id: "s4", inFrom: 5.15, inTo: 5.5, outFrom: 9, outTo: 10 },
];

function getSkyColor(frameIdx: number): string {
  const idx = clamp(frameIdx, 0, TOTAL_FRAMES - 1);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

export default function RavelKiteScrollFilm() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const s0Ref = useRef<HTMLDivElement>(null);
  const s1Ref = useRef<HTMLDivElement>(null);
  const s2Ref = useRef<HTMLDivElement>(null);
  const s3Ref = useRef<HTMLDivElement>(null);
  const s4Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const rail = railRef.current;
    const ball = ballRef.current;
    if (!section || !stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const overlayRefs = [s0Ref.current, s1Ref.current, s2Ref.current, s3Ref.current, s4Ref.current];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames: (HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(null);
    const isRealFrame: boolean[] = new Array(TOTAL_FRAMES).fill(false);
    let dirty = true;
    let disposed = false;
    let rafId = 0;
    let currentS = -1;
    let smoothedS = 0;
    let lastTs = performance.now();
    let stageHeight = stage.clientHeight || window.innerHeight;
    let canvasW = stage.clientWidth || window.innerWidth;
    let canvasH = stage.clientHeight || window.innerHeight;
    let isMobileMode = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;

    const loadStills = () => {
      for (const st of STILLS) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => {
          if (disposed) return;
          if (!isRealFrame[st.frame]) {
            frames[st.frame] = img;
            dirty = true;
          }
        };
        img.src = st.url;
      }
    };

    const findNearestFrame = (idx: number): { img: HTMLImageElement; frameIdx: number } | null => {
      if (frames[idx]) return { img: frames[idx]!, frameIdx: idx };
      for (let d = 1; d < TOTAL_FRAMES; d++) {
        if (idx - d >= 0 && frames[idx - d]) return { img: frames[idx - d]!, frameIdx: idx - d };
        if (idx + d < TOTAL_FRAMES && frames[idx + d])
          return { img: frames[idx + d]!, frameIdx: idx + d };
      }
      return null;
    };

    const drawFrame = (frameIdx: number, filmTime: number) => {
      const found = findNearestFrame(frameIdx);
      if (!found) {
        ctx.fillStyle = getSkyColor(frameIdx);
        ctx.fillRect(0, 0, canvasW, canvasH);
        return;
      }
      const { img } = found;
      const iw = img.naturalWidth || 1600;
      const ih = img.naturalHeight || 900;

      if (isMobileMode) {
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, canvasW, canvasH);
        const zoom = clamp(zoomAt(filmTime), 0.25, 1);
        const pan = clamp(panAt(filmTime), 0, 1);
        const dw = canvasW / zoom;
        const dh = (dw * ih) / iw;
        const dx = clamp(canvasW / 2 - pan * dw, canvasW - dw, 0);
        const dy = canvasH - dh;
        ctx.drawImage(img, dx, dy, dw, dh);
        const fadeH = dh * 0.13;
        const grad = ctx.createLinearGradient(0, dy, 0, dy + fadeH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, "rgba(228,217,212,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, Math.max(0, dy - 1), canvasW, fadeH + 2);
      } else {
        const scale = Math.max(canvasW / iw, canvasH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (canvasW - dw) / 2;
        const dy = (canvasH - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      }
    };

    const layout = () => {
      stageHeight = stage.clientHeight || window.innerHeight;
      isMobileMode = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const maxDpr = isMobileMode ? 2 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvasW = stage.clientWidth || window.innerWidth;
      canvasH = stageHeight;
      canvas.width = Math.round(canvasW * dpr);
      canvas.height = Math.round(canvasH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
    };

    const updateOverlays = (s: number) => {
      for (let i = 0; i < OVERLAYS.length; i++) {
        const spec = OVERLAYS[i];
        const el = overlayRefs[i];
        if (!el) continue;
        const visible = s >= spec.inFrom && s <= spec.outTo;
        if (!visible && i !== 0 && i !== 4) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        if (i === 0 && s > spec.outTo) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        if (i === 4 && s < spec.inFrom) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        el.style.opacity = "1";
        el.style.visibility = "visible";

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        const spanDur = spec.inTo - spec.inFrom;
        lines.forEach((span, idx) => {
          if (reducedMotion) {
            span.style.transform = "translateY(0%)";
            return;
          }
          const gap = spanDur * 0.18 * idx;
          const a = easeOutCubic(seg(s, spec.inFrom + gap, spec.inTo + gap));
          const b = seg(s, spec.outFrom, spec.outTo);
          const pct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${pct.toFixed(2)}%)`;
        });

        const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
        const aFade = reducedMotion ? 1 : easeOutCubic(seg(s, spec.inFrom, spec.inTo));
        const bFade = reducedMotion ? 0 : seg(s, spec.outFrom, spec.outTo);
        fades.forEach((f) => {
          f.style.opacity = `${(aFade * (1 - bFade)).toFixed(3)}`;
        });
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;

      const rectTop = section.getBoundingClientRect().top;
      const scrolled = Math.max(0, -rectTop);
      const goal = clamp(scrolled / Math.max(stageHeight, 1), 0, 8);

      if (reducedMotion) {
        smoothedS = goal;
      } else {
        const diff = goal - smoothedS;
        if (Math.abs(diff) < 0.0003) {
          smoothedS = goal;
        } else {
          smoothedS += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (smoothedS <= 7.1 || dirty) {
        if (Math.abs(smoothedS - currentS) > 0.0002 || dirty) {
          currentS = smoothedS;
          dirty = false;

          if (reducedMotion) {
            const stIdx =
              currentS < 0.9 ? 0 : currentS < 2.5 ? 121 : currentS < 4 ? 183 : currentS < 5 ? 264 : 360;
            drawFrame(stIdx, stIdx / 24);
          } else {
            const t = timeAt(clamp(currentS, 0, 6));
            const frameIdx = clamp(Math.round(t * 24), 0, TOTAL_FRAMES - 1);
            drawFrame(frameIdx, t);
          }

          updateOverlays(currentS);
        }
      }

      if (rail && ball) {
        const p = clamp(smoothedS / 6, 0, 1);
        const railH = rail.clientHeight || 220;
        ball.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
        if (smoothedS > 6.3) {
          rail.classList.add("is-hidden");
        } else {
          rail.classList.remove("is-hidden");
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startFrameExtraction = () => {
      if (reducedMotion) return;
      const vid = document.createElement("video");
      if (typeof (vid as HTMLVideoElement & { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback !== "function") {
        return;
      }
      vid.src = FILM_URL;
      vid.muted = true;
      vid.playsInline = true;
      vid.crossOrigin = "anonymous";
      vid.preload = "auto";
      vid.style.position = "fixed";
      vid.style.top = "0";
      vid.style.left = "0";
      vid.style.width = "2px";
      vid.style.height = "2px";
      vid.style.opacity = "0.01";
      vid.style.pointerEvents = "none";
      document.body.appendChild(vid);

      const offW = isMobileMode ? 1120 : 1600;
      const offH = isMobileMode ? 630 : 900;
      const off = document.createElement("canvas");
      off.width = offW;
      off.height = offH;
      const offCtx = off.getContext("2d");
      if (!offCtx) {
        vid.remove();
        return;
      }

      let caught = 0;
      let pass = 1;
      const blobUrls: string[] = [];

      const captureLoop = (_now: number, meta: VideoFrameCallbackMetadata) => {
        if (disposed) return;
        const idx = clamp(Math.round(meta.mediaTime * 24), 0, TOTAL_FRAMES - 1);
        if (!isRealFrame[idx]) {
          isRealFrame[idx] = true;
          caught++;
          try {
            offCtx.drawImage(vid, 0, 0, offW, offH);
            off.toBlob(
              (blob) => {
                if (!blob || disposed) return;
                const url = URL.createObjectURL(blob);
                blobUrls.push(url);
                const im = new Image();
                im.onload = () => {
                  if (disposed) return;
                  frames[idx] = im;
                  dirty = true;
                };
                im.src = url;
              },
              "image/jpeg",
              0.86
            );
          } catch {
            // CORS fallback retains stills
          }
        }
        if (!vid.ended && !disposed) {
          vid.requestVideoFrameCallback(captureLoop);
        }
      };

      const onEnded = () => {
        if (disposed) return;
        if (pass === 1 && caught < TOTAL_FRAMES * 0.93) {
          pass = 2;
          vid.currentTime = 0;
          vid.play().catch(() => {});
          vid.requestVideoFrameCallback(captureLoop);
        } else {
          vid.remove();
        }
      };

      const onVis = () => {
        if (disposed || !vid.parentNode) return;
        if (document.hidden) vid.pause();
        else vid.play().catch(() => {});
      };

      vid.addEventListener("ended", onEnded);
      document.addEventListener("visibilitychange", onVis);
      vid.requestVideoFrameCallback(captureLoop);
      vid.play().catch(() => {
        vid.remove();
      });

      return () => {
        document.removeEventListener("visibilitychange", onVis);
        vid.removeEventListener("ended", onEnded);
        vid.remove();
        blobUrls.forEach((u) => URL.revokeObjectURL(u));
      };
    };

    const handleInPageClick = (ev: MouseEvent) => {
      const a = (ev.target as HTMLElement | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const hash = a.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      ev.preventDefault();
      const dist = Math.abs(target.getBoundingClientRect().top);
      const instant = dist > window.innerHeight * 3;
      const isRow = target.classList.contains("ravel-row");
      target.scrollIntoView({
        behavior: instant ? "auto" : "smooth",
        block: isRow ? "center" : "start",
      });
      window.history.replaceState(null, "", hash);
    };

    loadStills();
    layout();
    updateOverlays(0);
    const cleanupVideo = startFrameExtraction();
    window.addEventListener("resize", layout);
    window.addEventListener("load", layout);
    document.addEventListener("click", handleInPageClick);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
      document.removeEventListener("click", handleInPageClick);
      if (cleanupVideo) cleanupVideo();
    };
  }, []);

  return (
    <>
      <div
        ref={railRef}
        className="ravel-rail"
        aria-hidden="true"
      >
        <div className="ravel-rail-line" />
        <div ref={ballRef} className="ravel-rail-ball">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path d="M4.5 9.5C9 7 15 11 19.5 8.5" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M3.5 14C8.5 11 15 16 20.5 13" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M7.5 4.2C9.5 9 11 15 8.5 19.8" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M13.5 3C14 8.5 16 14 14.5 20.5" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M5.8 17.5C10.5 15 15 18 18.2 15.5" stroke="#7d070d" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div id="top" ref={sectionRef} className="ravel-film-section">
        <div ref={stageRef} className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Una esfera roja impulsada por el viento recorre colinas, olas cobalto y dunas doradas dejando una línea roja de vuelo"
          />

          <div ref={s0Ref} className="say" id="s0">
            <div className="say-s0">
              <h1>
                <span className="ln"><span>Todo empieza con</span></span>
                <span className="ln"><span>una sola línea.</span></span>
              </h1>
              <p className="sub">
                <span className="ln"><span>Cometas recreativas, acrobáticas y de tracción.</span></span>
              </p>
            </div>
          </div>

          <div ref={s1Ref} className="say" id="s1">
            <div className="say-s1">
              <h2 className="say-big" style={{ color: "var(--cobalt)" }}>
                <span className="ln"><span>Brisa.</span></span>
              </h2>
              <p className="sub">
                <span className="ln"><span>Estabilidad real desde 8 km/h.</span></span>
              </p>
              <a href="#recomendador" className="more" data-fade="">
                Abrir recomendador
              </a>
            </div>
          </div>

          <div ref={s2Ref} className="say" id="s2">
            <div className="say-s2">
              <h2 className="say-big" style={{ color: "var(--ochre)" }}>
                <span className="ln"><span>Viento.</span></span>
              </h2>
              <p className="sub">
                <span className="ln"><span>Dos y cuatro hilos para dominar el cielo.</span></span>
              </p>
            </div>
          </div>

          <div ref={s3Ref} className="say" id="s3">
            <div className="say-s3">
              <p className="wait-word">
                <span className="ln"><span>Mira.</span></span>
              </p>
            </div>
          </div>

          <div ref={s4Ref} className="say" id="s4">
            <h2 className="say-s4-title">
              <span className="ln"><span>Un solo</span></span>
              <span className="ln"><span>cielo.</span></span>
            </h2>
            <p className="sub say-s4-sub">
              <span className="ln"><span>De tu primera delta familiar al vuelo acrobático.</span></span>
            </p>
            <a href="#world" className="btn say-s4-cta" data-fade="">
              Explorar cometas
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
