import { useEffect, useRef, useState } from "react";
import cakeImg from "../assets/extras/optimized/cake.webp";
import cookiesImg from "../assets/extras/optimized/imgi_4_68c0e4f744a6632cc3db5706.webp";
import cateringImg from "../assets/extras/optimized/imgi_5_68c0e4f632f3399471194aff.webp";
import { useScrollToElement } from "../hooks/useScrollToElement";
import { prefersReducedMotion } from "./season";

/*
 * Holiday section, the way Apple does it: palette tiles, one wrapped
 * signature shape (Texas, in red and blue paper with a white ribbon),
 * their own photos, and one clean greeting with their own catchphrase.
 * Motion: a quiet fade and rise when it scrolls in. Nothing to play with.
 */

const TEXAS =
  "M137.6 20.0 L236.6 20.0 L236.6 93.7 L249.6 100.6 L262.6 99.8 L272.4 109.3 L285.4 111.2 L305.0 120.7 L318.0 118.8 L331.0 124.5 L344.0 121.5 L353.8 123.4 L366.8 118.8 L379.9 118.0 L392.9 120.7 L402.7 124.5 L416.3 128.7 L430.7 132.1 L430.7 153.0 L430.7 191.4 L438.5 206.2 L446.6 221.4 L446.6 244.2 L441.7 255.6 L437.2 278.4 L418.9 284.1 L405.9 293.6 L389.6 308.8 L366.8 320.2 L347.3 331.6 L334.3 346.8 L324.5 365.8 L321.2 388.6 L327.7 419.0 L318.0 422.8 L295.2 415.2 L275.6 403.8 L262.6 384.8 L252.8 362.0 L233.3 339.2 L223.5 320.2 L210.5 293.6 L191.0 275.7 L171.4 274.6 L158.4 274.6 L148.6 282.2 L138.9 305.0 L129.1 305.0 L112.8 293.6 L96.5 286.0 L83.5 267.0 L77.0 244.2 L60.7 232.8 L41.2 213.8 L24.9 199.4 L21.0 191.0 L136.9 191.0Z";

const RX = 248; // ribbon crossing
const RY = 208;

function WrappedTexas() {
  return (
    <svg viewBox="0 0 467 443" className="h-full w-full" role="img" aria-label="Texas, gift-wrapped in red and blue with a white bow">
      <defs>
        <clipPath id="tss-tx">
          <path d={TEXAS} />
        </clipPath>
        <pattern id="tss-stripe-red" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="30" height="30" fill="#f4a3aa" />
          <rect width="15" height="30" fill="#c0333f" />
        </pattern>
        <pattern id="tss-dot-blue" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#0b74ff" />
          <circle cx="10" cy="10" r="9" fill="#7db8ff" />
          <circle cx="30" cy="30" r="9" fill="#7db8ff" />
        </pattern>
        <pattern id="tss-dot-red" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#e0525e" />
          <circle cx="10" cy="10" r="9" fill="#a8222e" />
          <circle cx="30" cy="30" r="9" fill="#a8222e" />
        </pattern>
        <pattern id="tss-stripe-blue" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="30" height="30" fill="#b9d8ff" />
          <rect width="15" height="30" fill="#2f86ff" />
        </pattern>
      </defs>
      <g clipPath="url(#tss-tx)">
        <rect x="0" y="0" width={RX} height={RY} fill="url(#tss-stripe-red)" />
        <rect x={RX} y="0" width={467 - RX} height={RY} fill="url(#tss-dot-blue)" />
        <rect x="0" y={RY} width={RX} height={443 - RY} fill="url(#tss-dot-red)" />
        <rect x={RX} y={RY} width={467 - RX} height={443 - RY} fill="url(#tss-stripe-blue)" />
        <rect x={RX - 8} y="0" width="16" height="443" fill="#ffffff" />
        <rect x="0" y={RY - 8} width="467" height="16" fill="#ffffff" />
      </g>
      {/* bow, drawn in white like a ribbon line */}
      <g transform={`translate(${RX} ${RY})`} fill="none" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 0 C-22 -46 -78 -44 -66 -8 C-58 14 -24 10 0 0Z" />
        <path d="M0 0 C22 -46 78 -44 66 -8 C58 14 24 10 0 0Z" />
        <path d="M-4 6 L-34 62 M4 6 L34 62" />
      </g>
      <circle cx={RX} cy={RY} r="13" fill="#ffffff" />
    </svg>
  );
}

function Photo({ src, alt }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />;
}

export function HolidayMosaic() {
  const ref = useRef(null);
  const [shown, setShown] = useState(prefersReducedMotion);
  const { scrollToElement } = useScrollToElement();

  useEffect(() => {
    if (shown || !ref.current) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);

  const tile = (extra) =>
    `tss-tile relative overflow-hidden ${shown ? "is-in" : ""} ${extra}`;
  const delay = (i) => ({ transitionDelay: `${i * 70}ms` });

  return (
    <section ref={ref} aria-labelledby="tss-holidays-title" className="bg-white">
      <div className="grid grid-cols-2 lg:grid-cols-12 lg:grid-rows-[25rem_23rem]">
        {/* the wrapped Texas */}
        <div className={tile("order-1 col-span-2 flex h-[22rem] items-center justify-center bg-[#fff6ea] lg:order-none lg:col-span-4 lg:col-start-5 lg:row-start-1 lg:h-auto")} style={delay(1)}>
          <div className="tss-wrapped h-[74%] w-[80%]">
            <WrappedTexas />
          </div>
        </div>

        <div className={tile("order-3 h-52 bg-[#f7d9dc] lg:order-none lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:h-auto")} style={delay(0)}>
          <Photo src={cakeImg} alt="A custom drip cake from Texas Sugar Daddies" />
        </div>
        <div className={tile("order-4 h-52 lg:order-none lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:h-auto")} style={delay(2)}>
          <Photo src={cookiesImg} alt="Fresh cookies and baked goods, including a Texas-shaped cookie" />
        </div>

        {/* wrapping paper */}
        <div
          aria-hidden="true"
          className={tile("order-5 h-52 lg:order-none lg:col-span-3 lg:col-start-1 lg:row-start-2 lg:h-auto")}
          style={{
            ...delay(3),
            background:
              "repeating-linear-gradient(-45deg, #c0333f 0 34px, #ffffff 34px 68px)",
          }}
        />

        {/* the greeting */}
        <div className={tile("order-2 col-span-2 flex flex-col items-center justify-center bg-[#8c1f2b] px-8 py-16 text-center text-white lg:order-none lg:col-span-6 lg:col-start-4 lg:row-start-2 lg:py-0")} style={delay(4)}>
          <h2 id="tss-holidays-title" className="font-display text-[clamp(2.6rem,4.6vw,4rem)] font-semibold leading-none tracking-tight">
            Happy Holidays.
          </h2>
          <p className="mt-4 text-xl text-white/90 md:text-2xl">Life is short, eat dessert first!</p>
          <p className="mt-3 max-w-md text-sm text-white/65">
            From the Texas Sugar Daddies bakery, café and catering kitchen in San Antonio.
          </p>
          <button
            type="button"
            onClick={() => scrollToElement("contact")}
            className="mt-8 cursor-pointer rounded-full border-none bg-[var(--brand-blue)] px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-600"
          >
            Get Your Quote
          </button>
        </div>

        <div className={tile("order-6 h-52 lg:order-none lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:h-auto")} style={delay(5)}>
          <Photo src={cateringImg} alt="A Texas Sugar Daddies catering spread" />
        </div>
      </div>
    </section>
  );
}
