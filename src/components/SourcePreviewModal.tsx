/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import DragResizeBox, { type BoxTransform } from "./DragResizeBox";

export default function SourcePreviewModal({
  sceneName,
  sourceName,
  sceneItemId,
  onClose,
  onTakeLive,
}: {
  sceneName: string;
  sourceName: string;
  sceneItemId: number;
  onClose: () => void;
  onTakeLive: () => void;
}) {
  const [frame, setFrame] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [box, setBox] = useState<BoxTransform | null>(null);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      const image = await window.beaconcast.obs.captureSource(sourceName);
      if (active) setFrame(image);
    };
    poll();
    const interval = setInterval(poll, 500);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [sourceName]);

  useEffect(() => {
    if (!adjusting) return;
    window.beaconcast.obs
      .getSceneItemTransform(sceneName, sceneItemId)
      .then((t) => {
        setBox({
          xPct: t.positionX / 1920,
          yPct: t.positionY / 1080,
          wPct: t.boundsWidth / 1920,
          hPct: t.boundsHeight / 1080,
        });
      });
  }, [adjusting]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-160 rounded-lg border border-neutral-800 bg-neutral-900 p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-200">
            {sourceName}
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-200"
          >
            ✕
          </button>
        </div>

        <div className="relative mb-4 aspect-video overflow-hidden rounded bg-black">
          {frame ? (
            <img
              src={frame}
              alt={sourceName}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-neutral-600">
              Loading…
            </div>
          )}
          {adjusting && box && (
            <DragResizeBox
              box={box}
              onChange={setBox}
              onCommit={(b) =>
                window.beaconcast.obs.setSceneItemBox(sceneName, sceneItemId, b)
              }
              label="Drag · corner to resize"
            />
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setAdjusting((v) => !v)}
            className={`flex-1 rounded-md border py-2 text-sm font-medium ${
              adjusting
                ? "border-cyan-500 text-cyan-400"
                : "border-neutral-700 text-neutral-300 hover:bg-neutral-800"
            }`}
          >
            {adjusting ? "Done Adjusting" : "Adjust Position"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-md border border-neutral-700 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800"
          >
            Close
          </button>
          <button
            onClick={() => {
              onTakeLive();
              onClose();
            }}
            className="flex-1 rounded-md bg-red-600 py-2 text-sm font-bold uppercase tracking-wide text-white hover:bg-red-500"
          >
            Cut to Program
          </button>
        </div>
      </div>
    </div>
  );
}
