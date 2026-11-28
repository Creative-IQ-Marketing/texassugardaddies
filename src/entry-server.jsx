import { prerender } from "react-dom/static";
import App from "./App.jsx";

/**
 * Build-time render of one route to HTML, so crawlers that don't run
 * JavaScript (AI answer engines, link previews) see the real page text.
 * The browser still mounts the normal client app over it.
 */
export async function render() {
  const { prelude } = await prerender(<App />);
  return new Response(prelude).text();
}
