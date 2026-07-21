import { useEffect, useState } from "react";
import { useOverlayStore } from "../stores/overlayStore";

export default function Graphics({ onClose }: { onClose: () => void }) {
  const { ticker, lowerThird, overlayURL, load, setTicker, setLowerThird } =
    useOverlayStore();
  const [tickerDraft, setTickerDraft] = useState("");
  const [ltTitleDraft, setLtTitleDraft] = useState("");
  const [ltSubtitleDraft, setLtSubtitleDraft] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setTickerDraft(ticker.text);
  }, [ticker.text]);

  useEffect(() => {
    setLtTitleDraft(lowerThird.title);
    setLtSubtitleDraft(lowerThird.subtitle);
  }, [lowerThird.title, lowerThird.subtitle]);

  const copyURL = () => {
    navigator.clipboard.writeText(overlayURL);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-neutral-950 text-neutral-100">
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-800 px-6 py-3">
        <h1 className="text-lg font-semibold">Graphics</h1>
        <button
          onClick={onClose}
          className="text-sm text-neutral-400 hover:text-neutral-100"
        >
          ← Back
        </button>
      </header>

      <div className="mx-auto w-full max-w-xl flex-1 overflow-y-auto p-6">
        {/* OBS setup instructions */}
        <div className="mb-8 rounded-lg border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="mb-2 text-sm uppercase tracking-wide text-neutral-500">
            OBS Browser Source Setup
          </h2>
          <p className="mb-2 text-sm text-neutral-400">
            In OBS, add a Browser Source with this URL. Recommended size:
            1920×1080.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded bg-neutral-800 px-3 py-2 text-xs text-neutral-300">
              {overlayURL}
            </code>
            <button
              onClick={copyURL}
              className="shrink-0 rounded-md bg-neutral-100 px-3 py-2 text-xs font-medium text-neutral-900 hover:bg-white"
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>

        {/* Ticker */}
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-wide text-neutral-500">
              Ticker
            </h2>
            <button
              onClick={() => setTicker({ visible: !ticker.visible })}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                ticker.visible
                  ? "bg-red-600 text-white hover:bg-red-500"
                  : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              }`}
            >
              {ticker.visible ? "Hide" : "Show"}
            </button>
          </div>

          <textarea
            className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
            rows={2}
            value={tickerDraft}
            onChange={(e) => setTickerDraft(e.target.value)}
            placeholder="Enter ticker text..."
          />

          <div className="mb-3 flex items-center gap-3">
            <label className="text-sm text-neutral-400">Speed</label>
            <input
              type="range"
              min={8}
              max={40}
              value={ticker.speed}
              onChange={(e) => setTicker({ speed: Number(e.target.value) })}
              className="flex-1"
            />
            <span className="w-10 text-right text-sm text-neutral-400">
              {ticker.speed}s
            </span>
          </div>

          <button
            onClick={() => setTicker({ text: tickerDraft })}
            className="w-full rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
          >
            Update Ticker Text
          </button>
        </div>

        {/* Lower Third */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-wide text-neutral-500">
              Lower Third
            </h2>
            <button
              onClick={() => setLowerThird({ visible: !lowerThird.visible })}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                lowerThird.visible
                  ? "bg-red-600 text-white hover:bg-red-500"
                  : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              }`}
            >
              {lowerThird.visible ? "Hide" : "Show"}
            </button>
          </div>

          <input
            className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
            value={ltTitleDraft}
            onChange={(e) => setLtTitleDraft(e.target.value)}
            placeholder="Name / Title"
          />
          <input
            className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
            value={ltSubtitleDraft}
            onChange={(e) => setLtSubtitleDraft(e.target.value)}
            placeholder="Subtitle / Role"
          />

          <button
            onClick={() =>
              setLowerThird({ title: ltTitleDraft, subtitle: ltSubtitleDraft })
            }
            className="w-full rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
          >
            Update Lower Third
          </button>
        </div>
      </div>
    </div>
  );
}
