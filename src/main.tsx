import React from "react";
import ReactDOM from "react-dom/client";
import { getCurrentWindow } from "@tauri-apps/api/window";
import App from "./App";
import { APP_TITLE } from "./constants/app";
import "./styles/tailwind.css";

// All windows load this same index.html, so without this every window's
// renderer process self-reports the same document title to the OS — that's
// why Windows Task Manager showed every WebView2 child process as the
// identical "WebView2: FrameForge", with no way to tell overlays apart from
// the main window. Giving each window its own document.title fixes that at
// the source — Task Manager reads it straight from the page, not from the
// (undecorated, titlebar-less) native window title.
const WINDOW_TITLES: Record<string, string> = {
  main: APP_TITLE,
  "relic-overlay": `${APP_TITLE} — Relic Overlay`,
  "relic-pick-overlay": `${APP_TITLE} — Relic Picker`,
  "riven-overlay": `${APP_TITLE} — Riven Overlay`,
  "arbitration-overlay": `${APP_TITLE} — Arbitration Overlay`,
  "modular-popout": `${APP_TITLE} — Modular Window`,
  "overlay-test": `${APP_TITLE} — Overlay Test`,
};
document.title = WINDOW_TITLES[getCurrentWindow().label] ?? APP_TITLE;

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
