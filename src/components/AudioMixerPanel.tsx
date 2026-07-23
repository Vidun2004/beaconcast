import { useEffect } from "react";
import { useAudioStore } from "../stores/audioStore";
import { useCameraStore } from "../stores/cameraStore";

export default function AudioMixerPanel({
  sceneName,
  onAddDevice,
}: {
  sceneName: string;
  onAddDevice: () => void;
}) {
  const { sources, loadFor, setVolume, toggleMute } = useAudioStore();
  const deleteSource = useCameraStore((s) => s.deleteSource);

  useEffect(() => {
    // Re-scan is triggered externally when the scene's source list changes;
    // this component just renders whatever audioStore currently has for this scene.
  }, [sceneName]);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Audio
        </h2>
        <button
          onClick={onAddDevice}
          className="text-xs text-neutral-400 hover:text-neutral-100"
        >
          + Add Audio Device
        </button>
      </div>
      {sources.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-800 p-4 text-center text-sm text-neutral-600">
          No audio devices added yet
        </p>
      ) : (
        <div className="space-y-2">
          {sources.map((s) => (
            <div
              key={s.sourceName}
              className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2"
            >
              <button
                onClick={() => toggleMute(s.sourceName)}
                className={`shrink-0 rounded px-2 py-1 text-xs font-medium ${s.muted ? "bg-red-600 text-white" : "bg-neutral-800 text-neutral-300"}`}
              >
                {s.muted ? "Muted" : "Mute"}
              </button>
              <span className="w-28 shrink-0 truncate text-xs text-neutral-300">
                {s.sourceName}
              </span>
              <input
                type="range"
                min={-60}
                max={0}
                step={0.5}
                value={s.volumeDb}
                onChange={(e) =>
                  setVolume(s.sourceName, Number(e.target.value))
                }
                className="flex-1"
              />
              <span className="w-14 shrink-0 text-right text-xs text-neutral-500">
                {s.volumeDb.toFixed(1)} dB
              </span>
              <button
                onClick={() => {
                  if (window.confirm(`Delete audio device "${s.sourceName}"?`))
                    deleteSource(s.sourceName, sceneName);
                }}
                className="shrink-0 text-xs text-neutral-600 hover:text-red-400"
                title="Delete"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      {loadFor === undefined && null /* placeholder, no-op */}
    </div>
  );
}
