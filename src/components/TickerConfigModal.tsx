import { useState } from "react";
import { useOverlayStore } from "../stores/overlayStore";

const FONTS = [
  { label: "Segoe UI", value: "Segoe UI, Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Impact", value: "Impact, sans-serif" },
  { label: "Courier New", value: "Courier New, monospace" },
];

export default function TickerConfigModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const { ticker, setTicker } = useOverlayStore();
  const [text, setText] = useState(ticker.text);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="max-h-[85vh] w-105 overflow-y-auto rounded-lg border border-neutral-800 bg-neutral-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-200">Ticker</h2>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-200"
          >
            ✕
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs text-neutral-500">Visible</span>
          <button
            onClick={() => setTicker({ visible: !ticker.visible })}
            className={`rounded px-3 py-1 text-xs font-medium ${ticker.visible ? "bg-red-600 text-white" : "bg-neutral-800 text-neutral-300"}`}
          >
            {ticker.visible ? "On" : "Off"}
          </button>
        </div>

        <label className="mb-1 block text-xs text-neutral-500">Text</label>
        <textarea
          className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => setTicker({ text })}
        />

        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Position
            </label>
            <select
              className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm text-neutral-100"
              value={ticker.position}
              onChange={(e) =>
                setTicker({ position: e.target.value as "top" | "bottom" })
              }
            >
              <option value="bottom">Bottom</option>
              <option value="top">Top</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Direction
            </label>
            <select
              className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm text-neutral-100"
              value={ticker.direction}
              onChange={(e) =>
                setTicker({ direction: e.target.value as "ltr" | "rtl" })
              }
            >
              <option value="ltr">Right → Left</option>
              <option value="rtl">Left → Right</option>
            </select>
          </div>
        </div>

        <label className="mb-1 block text-xs text-neutral-500">
          Scroll speed: {ticker.speed}s
        </label>
        <input
          type="range"
          min={8}
          max={40}
          value={ticker.speed}
          onChange={(e) => setTicker({ speed: Number(e.target.value) })}
          className="mb-3 w-full"
        />

        <label className="mb-1 block text-xs text-neutral-500">
          Font size: {ticker.fontSize}px
        </label>
        <input
          type="range"
          min={14}
          max={60}
          value={ticker.fontSize}
          onChange={(e) => setTicker({ fontSize: Number(e.target.value) })}
          className="mb-3 w-full"
        />

        <label className="mb-1 block text-xs text-neutral-500">Font</label>
        <select
          className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm text-neutral-100"
          value={ticker.fontFamily}
          onChange={(e) => setTicker({ fontFamily: e.target.value })}
        >
          {FONTS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Text color
            </label>
            <input
              type="color"
              className="h-9 w-full rounded-md border border-neutral-700 bg-neutral-800"
              value={ticker.textColor}
              onChange={(e) => setTicker({ textColor: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Background
            </label>
            <input
              type="color"
              className="h-9 w-full rounded-md border border-neutral-700 bg-neutral-800"
              value={ticker.bgColor}
              onChange={(e) => setTicker({ bgColor: e.target.value })}
            />
          </div>
        </div>

        <label className="mb-1 block text-xs text-neutral-500">
          Background opacity: {Math.round(ticker.bgOpacity * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={ticker.bgOpacity}
          onChange={(e) => setTicker({ bgOpacity: Number(e.target.value) })}
          className="mb-4 w-full"
        />

        <button
          onClick={onClose}
          className="w-full rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
        >
          Done
        </button>
      </div>
    </div>
  );
}
