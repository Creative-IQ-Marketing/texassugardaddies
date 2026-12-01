import { useEffect, useId, useRef } from "react";
import { prefersReducedMotion } from "./season";

/*
 * Glass ornaments hanging from the top of a section, beside the title.
 * Red, blue and silver glass; one carries the Texas star.
 * They swing when the cursor touches them and settle like real ones.
 */

const GLASS = {
  red: ["#ff9aa1", "#d23a47", "#7c1520"],
  blue: ["#9fd0ff", "#1c7ff5", "#05357a"],
  silver: ["#ffffff", "#dfe5ee", "#8e9aab"],
};

const SETS = {
  a: [
    { at: 0, len: 74, r: 21, glass: "red" },
    { at: 52, len: 128, r: 27, glass: "blue", star: true },
    { at: 110, len: 46, r: 16, glass: "silver" },
  ],
  b: [
    { at: 0, len: 112, r: 24, glass: "silver" },
    { at: 50, len: 58, r: 18, glass: "blue" },
    { at: 96, len: 92, r: 23, glass: "red", star: true },
  ],
};

function starPoints(cx, cy, R, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r : R;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)},${(cy + Math.sin(a) * rad).toFixed(2)}`);
  }
  return pts.join(" ");
}

function Bauble({ len, r, glass, star, uid }) {
  const ref = useRef(null);
  const [hi, mid, lo] = GLASS[glass];
  const w = r * 2 + 8;
  const capH = r * 0.42;
  const cy = len + capH + r - 1;
  const h = cy + r + 2;

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    let anim = null;
    const swing = (amp) => {
      anim?.cancel();
      anim = el.animate(
        [0, amp, -amp * 0.72, amp * 0.48, -amp * 0.28, amp * 0.12, 0].map((d) => ({
          transform: `rotate(${d}deg)`,
        })),
        { duration: 2200 + len * 6, easing: "cubic-bezier(.37,0,.63,1)" },
      );
    };
    let lastX = 0;
    const onEnter = (e) => {
      const dir = e.clientX >= lastX ? 1 : -1;
      swing(dir * (9 + Math.random() * 5));
    };
    const onMove = (e) => {
      lastX = e.clientX;
    };
    const hit = el.querySelector("[data-hit]");
    hit.addEventListener("pointerenter", onEnter);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      anim?.cancel();
      hit.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("pointermove", onMove);
    };
  }, [len]);

  return (
    <div ref={ref} style={{ width: w, height: h, transformOrigin: "50% 0" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block overflow-visible">
        <defs>
          <radialGradient id={`xm-glass-${uid}`} cx="34%" cy="30%" r="78%">
            <stop offset="0" stopColor={hi} />
            <stop offset="0.45" stopColor={mid} />
            <stop offset="1" stopColor={lo} />
          </radialGradient>
          <linearGradient id={`xm-cap-metal-${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#8a6a2f" />
            <stop offset="0.45" stopColor="#f3d68e" />
            <stop offset="1" stopColor="#7a5a24" />
          </linearGradient>
        </defs>
        <line x1={w / 2} y1="0" x2={w / 2} y2={len} stroke="#94a3b8" strokeWidth="1" />
        <path
          d={`M${w / 2 - 3} ${len} a3 3.4 0 1 1 6 0`}
          fill="none"
          stroke="#b08a3e"
          strokeWidth="1.2"
        />
        <rect
          x={w / 2 - r * 0.34}
          y={len + 2}
          width={r * 0.68}
          height={capH}
          rx="1.5"
          fill={`url(#xm-cap-metal-${uid})`}
        />
        <circle
          data-hit
          cx={w / 2}
          cy={cy}
          r={r}
          fill={`url(#xm-glass-${uid})`}
          style={{ filter: "drop-shadow(0 8px 10px rgb(15 23 42 / 0.22))", pointerEvents: "auto" }}
        />
        {star && (
          <polygon
            points={starPoints(w / 2, cy + 1, r * 0.42, r * 0.17)}
            fill="#ffffff"
            opacity={glass === "silver" ? 0.9 : 0.55}
          />
        )}
        <ellipse
          cx={w / 2 - r * 0.38}
          cy={cy - r * 0.42}
          rx={r * 0.2}
          ry={r * 0.32}
          transform={`rotate(-28 ${w / 2 - r * 0.38} ${cy - r * 0.42})`}
          fill="#ffffff"
          opacity="0.75"
        />
      </svg>
    </div>
  );
}

/** A cluster of ornaments hung from the section's top edge. Wide screens only. */
export function Baubles({ side = "right", set = "a", offset = 48 }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const items = SETS[set];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 z-[2] hidden lg:block"
      style={{ [side]: offset }}
    >
      {items.map((b, i) => (
        <div
          key={i}
          className="absolute top-0"
          style={{ [side]: b.at, transform: side === "right" ? "translateX(50%)" : "translateX(-50%)" }}
        >
          <Bauble {...b} uid={`${uid}-${i}`} />
        </div>
      ))}
    </div>
  );
}
