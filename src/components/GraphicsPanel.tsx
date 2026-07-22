/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useOverlayStore } from "../stores/overlayStore";

export default function GraphicsPanel() {
  const { ticker, lowerThird, overlayURL, load, setTicker, setLowerThird } =
    useOverlayStore();
  const [open, setOpen] = useState(false);
  const [tickerDraft, setTickerDraft] = useState("");
  const [ltTitleDraft, setLtTitleDraft] = useState("");
  const [ltSubtitleDraft, setLtSubtitleDraft] = useState("");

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

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 rounded-full bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 shadow-lg hover:bg-white"
      >
        Graphics
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 rounded-lg border border-neutral-800 bg-neutral-900 p-4 shadow-2xl">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-200">Graphics</h2>
        <button
          onClick={() => setOpen(false)}
          className="text-neutral-500 hover:text-neutral-200"
        >
          ✕
        </button>
      </div>

      <div className="mb-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-neutral-500">
            Ticker
          </span>
          <button
            onClick={() => setTicker({ visible: !ticker.visible })}
            className={`rounded px-2 py-0.5 text-xs font-medium ${
              ticker.visible
                ? "bg-red-600 text-white"
                : "bg-neutral-800 text-neutral-300"
            }`}
          >
            {ticker.visible ? "On" : "Off"}
          </button>
        </div>
        <textarea
          className="mb-1 w-full rounded border border-neutral-700 bg-neutral-800 px-2 py-1 text-xs text-neutral-100 outline-none focus:border-neutral-500"
          rows={2}
          value={tickerDraft}
          onChange={(e) => setTickerDraft(e.target.value)}
        />
        <button
          onClick={() => setTicker({ text: tickerDraft })}
          className="w-full rounded bg-neutral-100 py-1 text-xs font-medium text-neutral-900 hover:bg-white"
        >
          Update
        </button>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-neutral-500">
            Lower Third
          </span>
          <button
            onClick={() => setLowerThird({ visible: !lowerThird.visible })}
            className={`rounded px-2 py-0.5 text-xs font-medium ${
              lowerThird.visible
                ? "bg-red-600 text-white"
                : "bg-neutral-800 text-neutral-300"
            }`}
          >
            {lowerThird.visible ? "On" : "Off"}
          </button>
        </div>
        <input
          className="mb-1 w-full rounded border border-neutral-700 bg-neutral-800 px-2 py-1 text-xs text-neutral-100 outline-none focus:border-neutral-500"
          value={ltTitleDraft}
          onChange={(e) => setLtTitleDraft(e.target.value)}
          placeholder="Name / Title"
        />
        <input
          className="mb-1 w-full rounded border border-neutral-700 bg-neutral-800 px-2 py-1 text-xs text-neutral-100 outline-none focus:border-neutral-500"
          value={ltSubtitleDraft}
          onChange={(e) => setLtSubtitleDraft(e.target.value)}
          placeholder="Subtitle / Role"
        />
        <button
          onClick={() =>
            setLowerThird({ title: ltTitleDraft, subtitle: ltSubtitleDraft })
          }
          className="w-full rounded bg-neutral-100 py-1 text-xs font-medium text-neutral-900 hover:bg-white"
        >
          Update
        </button>
      </div>

      <p className="mt-3 truncate text-[10px] text-neutral-600">{overlayURL}</p>
    </div>
  );
}
