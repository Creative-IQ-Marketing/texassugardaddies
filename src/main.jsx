import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/fraunces/500.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "./input.css";
import App from "./App.jsx";

const rootEl = document.getElementById("root");
// Drop the build-time markup marker (see scripts/ssr-render.mjs); the app
// renders the same page fresh.
rootEl.removeAttribute("data-ssr");

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
