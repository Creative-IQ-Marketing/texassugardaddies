import { useEffect, useState } from "react";
import { LightString } from "./lights";
import { Snowfall, SnowCap, SnowBank } from "./snow";
import "./xmas.css";

/*
 * Texas Sugar Daddies: a red, white and blue Texas Christmas.
 * Atmosphere only. No offers, no tags, no flicker, nothing over photos.
 * - Header: snow on the bar, steady lights underneath that swing when touched
 * - Hero: gentle snowfall
 * - Order buttons: a little snow on top
 * - Sections: glass ornaments that swing when touched
 * - Popup: arrives as a wrapped present (their own copy inside)
 * - Holiday section: Apple-style tiles, Texas gift-wrapped, their catchphrase
 * - Footer: snowbank and Happy Holidays
 */

export { Baubles } from "./ornaments";
export { GiftReveal, GiftBanner } from "./gift";
export { HolidayMosaic } from "./mosaic";

/* Header ------------------------------------------------------------ */

/** Shown while the header floats over the hero; it steps aside over page text. */
export function HeaderLights() {
  const [overHero, setOverHero] = useState(true);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setOverHero(window.scrollY < window.innerHeight * 0.6);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <LightString
      id="header"
      className="left-0 right-0 top-[calc(100%-3px)] h-12 w-full transition-opacity duration-500"
      style={{ opacity: overHero ? 1 : 0 }}
      hooks={(w) => {
        const inset = 34;
        const n = Math.max(3, Math.round((w - inset * 2) / 92));
        return Array.from({ length: n + 1 }, (_, i) => [inset + ((w - inset * 2) * i) / n, 1]);
      }}
      slack={1.035}
      spacing={10}
      scale={0.82}
      scrollKick
    />
  );
}

export function HeaderSnow() {
  return <SnowCap seed={7} inset={26} up={13} down={4} scale={1.9} />;
}

/* Hero -------------------------------------------------------------- */

export function HeroSnow() {
  return <Snowfall density={0.75} className="inset-0 z-[5] h-full w-full" />;
}

/* Buttons ----------------------------------------------------------- */

export function ButtonSnow({ seed = 21, inset = 16 }) {
  return <SnowCap seed={seed} inset={inset} up={9} down={3} scale={1.4} />;
}

/** Snow drifting over the seam where the hero meets the next section. */
export function SeamDrift() {
  return <SnowBank seed={31} />;
}

/* Footer ------------------------------------------------------------ */

export function FooterSnow() {
  return (
    <>
      <SnowBank />
      <div className="relative z-[2] mx-auto max-w-7xl px-6 pt-16 text-center">
        <p className="font-display text-[clamp(1.6rem,3vw,2.4rem)] font-semibold text-white">
          Happy Holidays
        </p>
        <p className="mt-2 text-sm text-slate-400">
          <span aria-hidden="true" className="text-[var(--brand-red)]">★</span>{" "}
          Made with pride in San Antonio, Texas{" "}
          <span aria-hidden="true" className="text-[var(--brand-blue)]">★</span>
        </p>
      </div>
    </>
  );
}
