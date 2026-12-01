import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, rng } from "./season";

/* ------------------------------------------------------------------ */
/* Snowfall: three depths, soft bokeh up front, parts around the cursor */
/* ------------------------------------------------------------------ */

const LAYERS = [
  { share: 0.55, r: [0.8, 1.6], speed: [0.25, 0.5], alpha: [0.45, 0.7], blur: false },
  { share: 0.35, r: [1.8, 2.8], speed: [0.55, 0.9], alpha: [0.65, 0.9], blur: false },
  { share: 0.1, r: [5, 9], speed: [0.9, 1.4], alpha: [0.12, 0.22], blur: true },
];

export function Snowfall({ density = 1, className = "", style }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const reduced = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes = [];
    let raf = 0;
    let visible = true;
    const pointer = { x: -1e4, y: -1e4 };

    const make = (layer, y) => {
      const L = LAYERS[layer];
      const lerp = ([a, b]) => a + Math.random() * (b - a);
      return {
        layer,
        x: Math.random() * w,
        y: y ?? Math.random() * h,
        r: lerp(L.r),
        vy: lerp(L.speed),
        a: lerp(L.alpha),
        phase: Math.random() * Math.PI * 2,
        sway: 0.2 + Math.random() * 0.5,
        ox: 0,
      };
    };

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const count = Math.min(170, Math.round(((w * h) / 9000) * density));
      flakes = [];
      LAYERS.forEach((L, i) => {
        for (let k = 0; k < Math.round(count * L.share); k++) flakes.push(make(i));
      });
    };

    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const x = f.x + f.ox + Math.sin(t * 0.0006 * f.sway + f.phase) * 12 * f.sway;
        if (LAYERS[f.layer].blur) {
          const g = ctx.createRadialGradient(x, f.y, 0, x, f.y, f.r);
          g.addColorStop(0, `rgba(255,255,255,${f.a})`);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = `rgba(255,255,255,${f.a})`;
        }
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const frame = (t) => {
      raf = 0;
      if (!visible || document.hidden) return;
      for (const f of flakes) {
        f.y += f.vy;
        // part around the cursor, then drift back
        const dx = f.x + f.ox - pointer.x;
        const dy = f.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 90) f.ox += (dx / (d || 1)) * (1 - d / 90) * 2.2;
        f.ox *= 0.97;
        if (f.y - f.r > h) Object.assign(f, make(f.layer, -10));
      }
      draw(t);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(frame);
    };

    layout();
    if (reduced) draw(0);
    else start();

    const ro = new ResizeObserver(() => {
      layout();
      if (reduced) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const onPointer = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onVis = () => !document.hidden && start();
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
      style={style}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Snow cap: a lumpy layer of snow resting on top of an element         */
/* ------------------------------------------------------------------ */

function capPath(width, up, down, seed, scale = 1) {
  const rand = rng(seed);
  let x = 0;
  const top = [];
  while (x < width) {
    const step = (10 + rand() * 18) * scale;
    top.push([Math.min(width, x + step / 2), up - (0.45 + rand() * 0.55) * up]);
    x += step;
  }
  let d = `M0 ${up + 1}`;
  d += ` C0 ${up * 0.5} ${top[0][0] * 0.4} ${top[0][1]} ${top[0][0]} ${top[0][1]}`;
  for (let i = 1; i < top.length; i++) {
    const [px, py] = top[i - 1];
    const [cx, cy] = top[i];
    const mx = (px + cx) / 2;
    const dip = Math.max(py, cy) + up * 0.18;
    d += ` Q${mx} ${dip} ${cx} ${cy}`;
  }
  const last = top[top.length - 1];
  d += ` C${last[0] + (width - last[0]) * 0.6} ${last[1]} ${width} ${up * 0.5} ${width} ${up + 1}`;
  // underside: rests on the edge, with a few soft overhangs
  x = width;
  while (x > 0) {
    const step = (14 + rand() * 22) * scale;
    const nx = Math.max(0, x - step);
    const hang = rand() < 0.35 ? down + rand() * down * 1.6 : down * (0.4 + rand() * 0.5);
    d += ` Q${(x + nx) / 2} ${up + hang} ${nx} ${up + down * 0.35}`;
    x = nx;
  }
  return `${d}Z`;
}

export function SnowCap({ seed = 3, inset = 16, up = 7, down = 3, scale = 1, className = "" }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const h = up + down * 2.8;
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 block ${className}`}
      style={{ left: inset, right: inset, top: -up, height: h }}
    >
      {width > 0 && (
        <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} className="block overflow-visible">
          <defs>
            <linearGradient id={`xm-cap-${seed}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.4" stopColor="#ffffff" />
              <stop offset="1" stopColor="#cfdcef" />
            </linearGradient>
          </defs>
          <path
            d={capPath(width, up, down, seed, scale)}
            fill={`url(#xm-cap-${seed})`}
            style={{ filter: "drop-shadow(0 1px 0.6px rgb(15 23 42 / 0.28))" }}
          />
        </svg>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Snowbank along the top of the footer                                 */
/* ------------------------------------------------------------------ */

export function SnowBank({ seed = 11 }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const up = 22;
  const down = 16;
  const h = up + down * 2.8;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-[1]"
      style={{ top: -up, height: h }}
    >
      {width > 0 && (
        <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} className="block">
          <defs>
            <linearGradient id="xm-bank" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.3" stopColor="#ffffff" />
              <stop offset="1" stopColor="#cfdcef" />
            </linearGradient>
          </defs>
          <path d={capPath(width, up, down, seed, 3.2)} fill="url(#xm-bank)" />
        </svg>
      )}
    </div>
  );
}
