import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./season";

/*
 * A real string of Christmas lights: a verlet rope hung between hooks.
 * Bulbs glow steadily (no flicker) and swing only when the cursor
 * brushes them or the page scrolls.
 * Bulbs run red, warm white, blue: the Texas flag in their logo.
 */

const BULBS = [
  { glow: [255, 70, 88], core: "#ff8a93", base: "#c0333f" },
  { glow: [255, 232, 186], core: "#fffaf0", base: "#f1dfb8" },
  { glow: [56, 148, 255], core: "#8fc5ff", base: "#0b74ff" },
];

const GRAVITY = 0.32;
const DAMPING = 0.986;
const ITERATIONS = 8;

function buildRope(hooks, slack, spacing) {
  const pts = [];
  const links = [];
  for (let s = 0; s < hooks.length - 1; s++) {
    const [ax, ay] = hooks[s];
    const [bx, by] = hooks[s + 1];
    const straight = Math.hypot(bx - ax, by - ay);
    const length = straight * slack;
    const n = Math.max(3, Math.round(length / spacing));
    const rest = length / n;
    const start = s === 0 ? 0 : 1;
    if (s === 0) pts.push({ x: ax, y: ay, px: ax, py: ay, pin: true });
    for (let i = start; i <= n; i++) {
      if (i === 0) continue;
      const t = i / n;
      const sag = Math.sin(Math.PI * t) * (length - straight) * 0.9;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t + sag;
      pts.push({ x, y, px: x, py: y, pin: i === n });
      links.push([pts.length - 2, pts.length - 1, rest]);
    }
  }
  return { pts, links };
}

function step(rope) {
  const { pts, links } = rope;
  for (const p of pts) {
    if (p.pin) continue;
    const vx = (p.x - p.px) * DAMPING;
    const vy = (p.y - p.py) * DAMPING;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + GRAVITY;
  }
  for (let k = 0; k < ITERATIONS; k++) {
    for (const [i, j, rest] of links) {
      const a = pts[i];
      const b = pts[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.0001;
      const diff = (d - rest) / d;
      const wa = a.pin ? 0 : b.pin ? 1 : 0.5;
      const wb = b.pin ? 0 : a.pin ? 1 : 0.5;
      a.x += dx * diff * wa;
      a.y += dy * diff * wa;
      b.x -= dx * diff * wb;
      b.y -= dy * diff * wb;
    }
  }
}

/**
 * @param hooks (w, h) => [[x, y], ...] hook points in canvas pixels
 */
export function LightString({
  id,
  hooks,
  slack = 1.06,
  spacing = 12,
  bulbEvery = 2,
  scale = 1,
  wire = "#22313f",
  scrollKick = false,
  className = "",
  style,
}) {
  const canvasRef = useRef(null);
  const hooksRef = useRef(hooks);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const reduced = prefersReducedMotion();
    let rope = null;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 };
    let bulbMeta = [];

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      rope = buildRope(hooksRef.current(w, h), slack, spacing);
      for (let i = 0; i < 160; i++) step(rope);
      bulbMeta = rope.pts.map((_, i) => ({
        color: BULBS[Math.floor(i / bulbEvery) % BULBS.length],
      }));
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const pts = rope.pts;

      // wire
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.strokeStyle = wire;
      ctx.lineWidth = 1.6 * scale;
      ctx.lineCap = "round";
      ctx.stroke();

      // bulbs
      for (let i = 1; i < pts.length - 1; i++) {
        if (pts[i].pin || i % bulbEvery !== 0) continue;
        const p = pts[i];
        const a = pts[i - 1];
        const b = pts[i + 1];
        let nx = -(b.y - a.y);
        let ny = b.x - a.x;
        if (ny < 0) {
          nx = -nx;
          ny = -ny;
        }
        const nl = Math.hypot(nx, ny) || 1;
        const swing = (p.x - p.px) * 0.06;
        const angle = Math.atan2(nx / nl, ny / nl) * 0.55 - swing;

        const meta = bulbMeta[i];
        const glow = 0.92;
        const [r, g, bl] = meta.color.glow;
        const s = scale;
        const cy = 5 * s + 6.6 * s;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-angle);

        {
          ctx.globalCompositeOperation = "lighter";
          const halo = ctx.createRadialGradient(0, cy, 0, 0, cy, 22 * s);
          halo.addColorStop(0, `rgba(${r},${g},${bl},${0.42 * glow})`);
          halo.addColorStop(1, `rgba(${r},${g},${bl},0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, cy, 22 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = "source-over";
        }

        // socket
        ctx.fillStyle = "#2c3b4a";
        ctx.beginPath();
        ctx.roundRect(-2.4 * s, 0, 4.8 * s, 5.6 * s, 1.2 * s);
        ctx.fill();

        // glass
        const glass = ctx.createRadialGradient(-1.2 * s, cy - 2 * s, 0.5, 0, cy, 7.5 * s);
        glass.addColorStop(0, meta.color.core);
        glass.addColorStop(1, meta.color.base);
        ctx.globalAlpha = 0.75 + 0.25 * glow;
        ctx.fillStyle = glass;
        ctx.beginPath();
        ctx.ellipse(0, cy, 4.3 * s, 6.9 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-1.4 * s, cy - 2.4 * s, 1 * s, 2 * s, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const frame = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      // brush: push the rope where the cursor passes
      if (now - pointer.t < 80) {
        for (const p of rope.pts) {
          if (p.pin) continue;
          const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (d < 48) {
            const f = (1 - d / 48) * 0.45;
            p.px -= pointer.vx * f;
            p.py -= pointer.vy * f;
          }
        }
      }
      step(rope);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(frame);
    };

    const onPointer = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (pointer.t) {
        pointer.vx = Math.max(-30, Math.min(30, x - pointer.x));
        pointer.vy = Math.max(-30, Math.min(30, y - pointer.y));
      }
      pointer.x = x;
      pointer.y = y;
      pointer.t = performance.now();
    };
    let lastY = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!scrollKick || !rope) return;
      const kick = Math.max(-4, Math.min(4, dy * 0.05));
      for (const p of rope.pts) {
        if (p.pin) continue;
        p.py += kick * (0.6 + Math.random() * 0.4);
        p.px -= kick * 0.5 * (Math.random() - 0.5);
      }
    };

    layout();
    if (reduced) draw();
    else start();

    const ro = new ResizeObserver(() => {
      layout();
      if (reduced) draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const onVis = () => !document.hidden && start();
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [id, slack, spacing, bulbEvery, scale, wire, scrollKick]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
      style={style}
    />
  );
}
