import { lazy, Suspense } from "react";
import { useSeason } from "./season";

// One lazy chunk for the whole Christmas layer; nothing loads off-season.
const load = () => import("./xmas.jsx");
const pick = (name) => lazy(() => load().then((m) => ({ default: m[name] })));

const PARTS = Object.fromEntries(
  [
    "HeaderLights",
    "HeaderSnow",
    "HeroSnow",
    "ButtonSnow",
    "Baubles",
    "GiftReveal",
    "GiftBanner",
    "FooterSnow",
    "HolidayMosaic",
    "SeamDrift",
  ].map((name) => [name, pick(name)]),
);

/** Renders a seasonal part only while the Christmas season is on. */
export function Xmas({ part, ...props }) {
  const on = useSeason();
  if (!on) return null;
  const Part = PARTS[part];
  return (
    <Suspense fallback={null}>
      <Part {...props} />
    </Suspense>
  );
}

