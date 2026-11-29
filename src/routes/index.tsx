import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import "@fontsource/pixelify-sans/latin-400.css";
import "@fontsource/pixelify-sans/latin-600.css";
import "@fontsource/pixelify-sans/latin-700.css";
import "../game/index.css";
import App from "../game/App";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Foil & Fortune" },
      { name: "description", content: "Open booster packs and collect pixel-art cards." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <ClientOnly fallback={null}>
      <App />
    </ClientOnly>
  );
}
