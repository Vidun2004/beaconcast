import { useEffect, useState } from "react";

export default function SourcePreviewModal({
  sourceName,
  onClose,
  onTakeLive,
}: {
  sourceName: string;
  onClose: () => void;
  onTakeLive: () => void;
}) {
  const [frame, setFrame] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      const image = await window.beaconcast.obs.captureSource(sourceName);
      if (active) setFrame(image);
    };
    poll();
    const interval = setInterval(poll, 500); // 2fps is plenty for a confirmation preview
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [sourceName]);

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

        <div className="mb-4 aspect-video overflow-hidden rounded bg-black">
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
        </div>

        <div className="flex gap-2">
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
