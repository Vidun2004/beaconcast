import { useState } from "react";
import { useOBSStore } from "../stores/obsStore";
import { usePreviewFrameStore } from "../stores/previewFrameStore";
import { useCameraStore } from "../stores/cameraStore";
import GraphicsPanel from "../components/GraphicsPanel";
import SourcePreviewModal from "../components/SourcePreviewModal";
import NewSceneModal from "../components/NewSceneModal";
import AddSourceModal from "@/components/AddSourceModal";

export default function PreviewProgram({
  onOpenSettings,
}: {
  onOpenSettings: () => void;
}) {
  const {
    status,
    scenes,
    previewScene,
    lastError,
    refreshScenes,
    setPreview,
    take,
  } = useOBSStore();
  const { previewFrame, programFrame } = usePreviewFrameStore();
  const { sources, setActive } = useCameraStore();

  const [previewingSource, setPreviewingSource] = useState<string | null>(null);
  const [showNewScene, setShowNewScene] = useState(false);
  const [showAddSource, setShowAddSource] = useState(false);

  const statusColor =
    status === "connected"
      ? "bg-green-500"
      : status === "connecting"
        ? "bg-yellow-500"
        : "bg-red-500";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-neutral-950 text-neutral-100">
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-800 px-6 py-3">
        <h1 className="text-lg font-semibold">BeaconCast</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <span className={`h-2.5 w-2.5 rounded-full ${statusColor}`} />
            OBS: {status}
          </div>
          <button
            onClick={refreshScenes}
            className="text-sm text-neutral-400 hover:text-neutral-100"
          >
            Refresh
          </button>
          <button
            onClick={onOpenSettings}
            className="text-sm text-neutral-400 hover:text-neutral-100"
          >
            Settings
          </button>
        </div>
      </header>

      {lastError && (
        <div className="shrink-0 border-b border-red-900 bg-red-950/50 px-6 py-2 text-sm text-red-300">
          {lastError}
        </div>
      )}

      <div className="grid shrink-0 grid-cols-2 gap-4 border-b border-neutral-800 p-4">
        <div>
          <p className="mb-1 text-xs uppercase tracking-wide text-yellow-500">
            Preview
          </p>
          <div
            onDoubleClick={() =>
              window.open(
                `${window.location.origin}${window.location.pathname}?monitor=preview`,
                "_blank",
                "width=960,height=540",
              )
            }
            className="aspect-video cursor-pointer overflow-hidden rounded-lg border-2 border-yellow-500 bg-black"
            title="Double-click to pop out"
          >
            {previewFrame ? (
              <img
                src={previewFrame}
                alt="Preview feed"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-600">
                No signal
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="mb-1 text-xs uppercase tracking-wide text-red-500">
            Program
          </p>
          <div
            onDoubleClick={() =>
              window.open(
                `${window.location.origin}${window.location.pathname}?monitor=program`,
                "_blank",
                "width=960,height=540",
              )
            }
            className="aspect-video cursor-pointer overflow-hidden rounded-lg border-2 border-red-600 bg-black"
            title="Double-click to pop out"
          >
            {programFrame ? (
              <img
                src={programFrame}
                alt="Program feed"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-600">
                No signal
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="flex flex-1 gap-6 overflow-hidden p-6">
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="mb-2 flex shrink-0 items-center justify-between">
            <h2 className="text-sm uppercase tracking-wide text-neutral-500">
              Scenes
            </h2>
            <button
              onClick={() => setShowNewScene(true)}
              className="text-xs text-neutral-400 hover:text-neutral-100"
            >
              + New Scene
            </button>
          </div>
          <div className="mb-4 grid grid-cols-3 gap-3 overflow-y-auto">
            {scenes.map((scene) => (
              <button
                key={scene.sceneName}
                onClick={() => setPreview(scene.sceneName)}
                className={`truncate rounded-lg border p-4 text-left transition ${
                  previewScene === scene.sceneName
                    ? "border-yellow-500 bg-yellow-500/10"
                    : "border-neutral-800 bg-neutral-900 hover:border-neutral-600"
                }`}
              >
                {scene.sceneName}
              </button>
            ))}
          </div>

          <div className="mb-2 flex shrink-0 items-center justify-between">
            <h2 className="text-sm uppercase tracking-wide text-neutral-500">
              Sources in "{previewScene ?? "—"}"
            </h2>
            {previewScene && (
              <button
                onClick={() => setShowAddSource(true)}
                className="text-xs text-neutral-400 hover:text-neutral-100"
              >
                + Add Source
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2 overflow-y-auto">
            {sources.length === 0 && (
              <p className="text-sm text-neutral-600">
                No sources in this scene yet
              </p>
            )}
            {sources.map((s) => (
              <button
                key={s.sourceName}
                onClick={() => setPreviewingSource(s.sourceName)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  s.sceneItemEnabled
                    ? "border-red-600 bg-red-600/10 text-red-400"
                    : "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-neutral-500"
                }`}
              >
                {s.sceneItemEnabled && "● "}
                {s.sourceName}
              </button>
            ))}
          </div>
        </section>

        <div className="flex shrink-0 flex-col items-center justify-center">
          <button
            onClick={take}
            disabled={status !== "connected"}
            className="rounded-full bg-red-600 px-8 py-4 font-bold uppercase tracking-wide text-white transition hover:bg-red-500 disabled:opacity-40"
          >
            Take
          </button>
        </div>
      </main>

      <GraphicsPanel />

      {previewingSource && previewScene && (
        <SourcePreviewModal
          sourceName={previewingSource}
          onClose={() => setPreviewingSource(null)}
          onTakeLive={() => {
            const source = sources.find(
              (s) => s.sourceName === previewingSource,
            );
            if (source) setActive(previewScene, source.sceneItemId);
          }}
        />
      )}

      {showNewScene && <NewSceneModal onClose={() => setShowNewScene(false)} />}
      {showAddSource && previewScene && (
        <AddSourceModal
          sceneName={previewScene}
          onClose={() => setShowAddSource(false)}
        />
      )}
    </div>
  );
}
