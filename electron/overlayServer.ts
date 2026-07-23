import express from "express";
import { createServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import path from "node:path";
import fs from "node:fs";
import store from "./store";

const PORT = 5590;
let wss: WebSocketServer | null = null;
const clients = new Set<WebSocket>();

export interface OverlayState {
  ticker: {
    visible: boolean;
    text: string;
    speed: number;
    position: "top" | "bottom";
    direction: "ltr" | "rtl";
    fontSize: number;
    textColor: string;
    bgColor: string;
    bgOpacity: number;
    fontFamily: string;
  };
  lowerThird: { visible: boolean; title: string; subtitle: string };
  logo: {
    visible: boolean;
    url: string;
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
    opacity: number;
    animation: "none" | "spin" | "pulse" | "bounce";
    speed: number; // seconds per cycle
    direction: "cw" | "ccw";
  };
}

let state: OverlayState = {
  ticker: {
    visible: false,
    text: "",
    speed: 20,
    position: "bottom",
    direction: "ltr",
    fontSize: 28,
    textColor: "#ffffff",
    bgColor: "#0a0a0f",
    bgOpacity: 0.85,
    fontFamily: "Segoe UI, Arial, sans-serif",
  },
  lowerThird: { visible: false, title: "", subtitle: "" },
  logo: {
    visible: false,
    url: "",
    xPct: 0.02,
    yPct: 0.02,
    wPct: 0.12,
    hPct: 0.12,
    opacity: 1,
    animation: "none",
    speed: 3,
    direction: "cw",
  },
};

export function startOverlayServer() {
  const persisted = store.get("overlay");
  state = {
    ticker: { ...state.ticker, ...persisted.ticker },
    lowerThird: { ...state.lowerThird, ...persisted.lowerThird },
    logo: { ...state.logo, ...persisted.logo },
  };

  const app = express();
  app.use(express.static(path.join(__dirname, "../overlay")));

  const httpServer = createServer(app);
  wss = new WebSocketServer({ server: httpServer });

  wss.on("connection", (ws) => {
    clients.add(ws);
    ws.send(JSON.stringify({ type: "state", payload: state }));
    ws.on("close", () => clients.delete(ws));
  });

  httpServer.listen(PORT, "127.0.0.1", () => {
    console.log(`Overlay server running at http://127.0.0.1:${PORT}`);
  });
}

function broadcast() {
  const message = JSON.stringify({ type: "state", payload: state });
  clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(message);
  });
}

export function getState() {
  return state;
}
export function getOverlayURL() {
  return `http://127.0.0.1:${PORT}/overlay.html`;
}

export function uploadLogo(sourceFilePath: string): string {
  const uploadsDir = path.join(__dirname, "../overlay/uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  const ext = path.extname(sourceFilePath) || ".png";
  const filename = `logo-${Date.now()}${ext}`;
  fs.copyFileSync(sourceFilePath, path.join(uploadsDir, filename));
  return `/uploads/${filename}`;
}

export function updateTicker(patch: Partial<OverlayState["ticker"]>) {
  state = { ...state, ticker: { ...state.ticker, ...patch } };
  store.set("overlay.ticker", state.ticker);
  broadcast();
}
export function updateLowerThird(patch: Partial<OverlayState["lowerThird"]>) {
  state = { ...state, lowerThird: { ...state.lowerThird, ...patch } };
  store.set("overlay.lowerThird", state.lowerThird);
  broadcast();
}
export function updateLogo(patch: Partial<OverlayState["logo"]>) {
  state = { ...state, logo: { ...state.logo, ...patch } };
  store.set("overlay.logo", state.logo);
  broadcast();
}
