// Static entry point: the same app and 3D scene without any Next.js server imports.
import { createRoot } from "react-dom/client";
import App from "./components/App";
import { configureStandaloneAssets } from "./lib/media";
import type { Book } from "./lib/types";
import library from "./data/library.json";
import "@fontsource/caprasimo/400.css";
import "@fontsource-variable/atkinson-hyperlegible-next/index.css";
import "./app/globals.css";

configureStandaloneAssets();
createRoot(document.getElementById("root")!).render(<App books={library as Book[]} initialKept={[]} />);
