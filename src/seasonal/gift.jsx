import { useEffect, useId, useRef, useState } from "react";
import { prefersReducedMotion } from "./season";

/*
 * The order popup arrives as a present: a blue box with a red ribbon
 * drops in, the lid pops off in a burst of stars and snow, and the
 * order card lifts out of it. Click the box to skip straight to the card.
 */

const BLUE = "#0b74ff";
const RED = "#c0333f";

function StarPattern({ id, opacity = 0.16 }) {
  return (
    <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse">
      <polygon
        points="13,5 14.9,10.4 20.6,10.5 16.1,14 17.7,19.5 13,16.3 8.3,19.5 9.9,14 5.4,10.5 11.1,10.4"
        fill="#ffffff"
        opacity={opacity}
      />
      <circle cx="2" cy="22" r="1.1" fill="#ffffff" opacity={opacity * 1.4} />
    </pattern>
  );
}

function Bow({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 4 L-16 30 L-9 27 L-6 34 Z" fill="#9e2833" />
      <path d="M4 4 L16 30 L9 27 L6 34 Z" fill="#9e2833" />
      <path d="M0 0 C-10 -22 -38 -20 -32 -4 C-28 6 -10 6 0 0Z" fill={RED} />
      <path d="M0 0 C10 -22 38 -20 32 -4 C28 6 10 6 0 0Z" fill={RED} />
      <path d="M-4 -1 C-12 -12 -26 -12 -25 -5 C-22 0 -12 1 -4 -1Z" fill="#8f1f2a" opacity="0.55" />
      <path d="M4 -1 C12 -12 26 -12 25 -5 C22 0 12 1 4 -1Z" fill="#8f1f2a" opacity="0.55" />
      <ellipse cx="0" cy="1" rx="7" ry="6.5" fill="#d84452" />
      <ellipse cx="-2" cy="-1" rx="2.4" ry="1.8" fill="#ffffff" opacity="0.35" />
    </g>
  );
}

function GiftBox({ lidOff }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg width="240" height="230" viewBox="0 0 240 230" className="block overflow-visible">
      <defs>
        <StarPattern id={`xm-wrap-${uid}`} />
        <linearGradient id={`xm-boxshade-${uid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="214" rx="92" ry="10" fill="#000" opacity="0.28" />
      {/* box */}
      <rect x="36" y="96" width="168" height="116" rx="6" fill={BLUE} />
      <rect x="36" y="96" width="168" height="116" rx="6" fill={`url(#xm-wrap-${uid})`} />
      <rect x="36" y="96" width="168" height="116" rx="6" fill={`url(#xm-boxshade-${uid})`} />
      <rect x="109" y="96" width="22" height="116" fill={RED} />
      <rect x="113" y="96" width="4" height="116" fill="#ffffff" opacity="0.18" />
      {/* lid */}
      <g className={`xm-lid ${lidOff ? "is-off" : ""}`}>
        <rect x="26" y="72" width="188" height="30" rx="5" fill="#2186ff" />
        <rect x="26" y="72" width="188" height="30" rx="5" fill={`url(#xm-wrap-${uid})`} />
        <rect x="26" y="96" width="188" height="6" rx="3" fill="#000" opacity="0.12" />
        <rect x="109" y="72" width="22" height="30" fill={RED} />
        <Bow x={120} y={70} />
      </g>
    </svg>
  );
}

function burst(host) {
  const colors = [RED, "#ffffff", BLUE, "#ffffff", RED];
  const r = host.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "xm-burst";
  document.body.appendChild(layer);
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height * 0.34;
  const anims = [];
  for (let i = 0; i < 26; i++) {
    const el = document.createElement("span");
    const star = i % 3 === 0;
    el.className = star ? "xm-burst-star" : "";
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.background = star ? "transparent" : colors[i % colors.length];
    if (star) el.style.color = colors[(i + 1) % colors.length];
    layer.appendChild(el);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
    const dist = 90 + Math.random() * 120;
    const dx = Math.cos(a) * dist;
    const dy = Math.sin(a) * dist;
    const rot = Math.random() * 360;
    anims.push(
      el.animate(
        [
          { transform: "translate(0,0) rotate(0) scale(.4)", opacity: 1 },
          { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(1)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${dx * 1.1}px,${dy + 120}px) rotate(${rot * 1.6}deg) scale(.9)`, opacity: 0 },
        ],
        { duration: 1300 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)" },
      ).finished,
    );
  }
  Promise.allSettled(anims).then(() => layer.remove());
}

export function GiftReveal({ children }) {
  const [phase, setPhase] = useState(() => (prefersReducedMotion() ? "open" : "drop"));
  const boxRef = useRef(null);

  useEffect(() => {
    if (phase === "open") return undefined;
    const timers = [];
    if (phase === "drop") timers.push(setTimeout(() => setPhase("pop"), 1000));
    if (phase === "pop") {
      if (boxRef.current) burst(boxRef.current);
      timers.push(setTimeout(() => setPhase("rise"), 380));
    }
    if (phase === "rise") timers.push(setTimeout(() => setPhase("open"), 900));
    return () => timers.forEach(clearTimeout);
  }, [phase]);

  const showBox = phase !== "open";
  const cardIn = phase === "rise" || phase === "open";

  return (
    <div className="relative my-auto w-full max-w-lg">
      {showBox && (
        <button
          type="button"
          ref={boxRef}
          onClick={() => setPhase("open")}
          aria-label="Open your holiday gift"
          className={`xm-giftbox absolute inset-0 z-10 m-auto flex cursor-pointer items-center justify-center border-none bg-transparent p-0 ${
            phase === "drop" ? "is-drop" : ""
          } ${phase === "rise" ? "is-leaving" : ""}`}
        >
          <GiftBox lidOff={phase !== "drop"} />
        </button>
      )}
      <div
        className={`xm-giftcard ${cardIn ? "is-in" : ""} ${phase === "open" ? "is-done" : ""}`}
        aria-hidden={!cardIn}
      >
        {children}
      </div>
    </div>
  );
}

/** Wrapping-paper band that replaces the popup's dark banner. */
export function GiftBanner({ children }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className="relative overflow-hidden text-white" style={{ background: BLUE }}>
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
        <defs>
          <StarPattern id={`xm-band-${uid}`} opacity={0.2} />
        </defs>
        <rect width="100%" height="100%" fill={`url(#xm-band-${uid})`} />
      </svg>
      <div aria-hidden="true" className="absolute inset-y-0 left-16 w-6" style={{ background: RED }} />
      <svg
        aria-hidden="true"
        width="96"
        height="72"
        viewBox="-48 -30 96 72"
        className="absolute left-[1.75rem] top-1 overflow-visible"
      >
        <Bow x={0} y={8} s={1} />
      </svg>
      <div className="relative py-6 pl-32 pr-16">
        <p className="font-display text-lg font-semibold leading-snug md:text-xl">{children}</p>
      </div>
    </div>
  );
}
