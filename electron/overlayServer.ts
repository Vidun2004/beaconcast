import express from "express";
import { createServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import path from "node:path";

const PORT = 5590;

let wss: WebSocketServer | null = null;
const clients = new Set<WebSocket>();

export interface OverlayState {
  ticker: {
    visible: boolean;
    text: string;
    speed: number; // seconds per full scroll
  };
  lowerThird: {
    visible: boolean;
    title: string;
    subtitle: string;
  };
}

let state: OverlayState = {
  ticker: { visible: false, text: "", speed: 20 },
  lowerThird: { visible: false, title: "", subtitle: "" },
};

export function startOverlayServer() {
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

export function updateTicker(patch: Partial<OverlayState["ticker"]>) {
  state = { ...state, ticker: { ...state.ticker, ...patch } };
  broadcast();
}

export function updateLowerThird(patch: Partial<OverlayState["lowerThird"]>) {
  state = { ...state, lowerThird: { ...state.lowerThird, ...patch } };
  broadcast();
}

export function getOverlayURL() {
  return `http://127.0.0.1:${PORT}/overlay.html`;
}
