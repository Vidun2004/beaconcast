import { useState } from "react";
import { useOverlayStore } from "../stores/overlayStore";
import DragResizeBox, { type BoxTransform } from "./DragResizeBox";

export default function LogoConfigModal({
  onClose,
  previewFrame,
}: {
  onClose: () => void;
  previewFrame: string | null;
}) {
  const { logo, setLogo, uploadLogo } = useOverlayStore();
  const [box, setBox] = useState<BoxTransform>({
    xPct: logo.xPct,
    yPct: logo.yPct,
    wPct: logo.wPct,
    hPct: logo.hPct,
  });

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = window.beaconcast.files.getPath(file);
    const url = await uploadLogo(path);
    setLogo({ visible: true, url });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-160 rounded-lg border border-neutral-800 bg-neutral-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-200">Logo</h2>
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
            onClick={() => setLogo({ visible: !logo.visible })}
            className={`rounded px-3 py-1 text-xs font-medium ${logo.visible ? "bg-red-600 text-white" : "bg-neutral-800 text-neutral-300"}`}
          >
            {logo.visible ? "On" : "Off"}
          </button>
        </div>

        <label className="mb-1 block text-xs text-neutral-500">
          Logo image
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="mb-4 w-full text-xs text-neutral-400"
        />

        <label className="mb-1 block text-xs text-neutral-500">
          Opacity: {Math.round(logo.opacity * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={logo.opacity}
          onChange={(e) => setLogo({ opacity: Number(e.target.value) })}
          className="mb-4 w-full"
        />

        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Animation
            </label>
            <select
              className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm text-neutral-100"
              value={logo.animation}
              onChange={(e) =>
                setLogo({ animation: e.target.value as typeof logo.animation })
              }
            >
              <option value="none">None</option>
              <option value="spin">Spin</option>
              <option value="pulse">Pulse</option>
              <option value="bounce">Bounce</option>
            </select>
          </div>
          {logo.animation === "spin" && (
            <div>
              <label className="mb-1 block text-xs text-neutral-500">
                Direction
              </label>
              <select
                className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm text-neutral-100"
                value={logo.direction}
                onChange={(e) =>
                  setLogo({ direction: e.target.value as "cw" | "ccw" })
                }
              >
                <option value="cw">Clockwise</option>
                <option value="ccw">Counter-clockwise</option>
              </select>
            </div>
          )}
        </div>

        {logo.animation !== "none" && (
          <div className="mb-4">
            <label className="mb-1 block text-xs text-neutral-500">
              Speed: {logo.speed}s per cycle
            </label>
            <input
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={logo.speed}
              onChange={(e) => setLogo({ speed: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        )}

        <label className="mb-1 block text-xs text-neutral-500">
          Position & size (drag on preview)
        </label>
        <div className="relative mb-2 aspect-video overflow-hidden rounded bg-black">
          {previewFrame ? (
            <img
              src={previewFrame}
              alt="Preview"
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-neutral-600">
              No signal
            </div>
          )}
          {logo.url && (
            <DragResizeBox
              box={box}
              onChange={setBox}
              onCommit={(b) =>
                setLogo({
                  xPct: b.xPct,
                  yPct: b.yPct,
                  wPct: b.wPct,
                  hPct: b.hPct,
                })
              }
              label="Logo"
            />
          )}
        </div>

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
