/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useOBSStore } from "../stores/obsStore";
import { usePreviewFrameStore } from "../stores/previewFrameStore";
import { useCameraStore } from "../stores/cameraStore";
import { useOverlayStore } from "../stores/overlayStore";
import type { OBSSource } from "../types/beaconcast";
import SourcePreviewModal from "../components/SourcePreviewModal";
import NewSceneModal from "../components/NewSceneModal";
import AddSourceModal from "../components/AddSourceModal";
import TickerConfigModal from "../components/TickerConfigModal";
import LogoConfigModal from "../components/LogoConfigModal";
import TemplatesModal from "../components/TemplatesModal";
import { useSourceCreationStore } from "../stores/sourceCreationStore";
import StreamRecordPanel from "@/components/StreamRecordPanel";
import AudioMixerPanel from "../components/AudioMixerPanel";
import AddAudioSourceModal from "../components/AddAudioSourceModal";
import { useAudioStore } from "../stores/audioStore";

const MIN_MONITOR_WIDTH = 180;
const MAX_MONITOR_WIDTH = 640;
const MIN_MONITOR_HEIGHT = 101;
const MAX_MONITOR_HEIGHT = 400;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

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
    deleteScene,
  } = useOBSStore();
  const { sources, setActive, deleteSource } = useCameraStore();
  const { previewFrame, programFrame } = usePreviewFrameStore();

  const [previewingSource, setPreviewingSource] = useState<OBSSource | null>(
    null,
  );
  const [showNewScene, setShowNewScene] = useState(false);
  const [showAddSource, setShowAddSource] = useState(false);
  const [showTickerConfig, setShowTickerConfig] = useState(false);
  const [showLogoConfig, setShowLogoConfig] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  const {
    ticker,
    logo,
    load: loadOverlay,
    ensureOverlaySource,
  } = useOverlayStore();
  const { inputKinds, loadKinds } = useSourceCreationStore();
  const [overlayStatus, setOverlayStatus] = useState<
    "idle" | "working" | "created" | "exists" | "error"
  >("idle");

  useEffect(() => {
    loadOverlay();
    loadKinds();
  }, []);

  const handleEnableOverlay = async () => {
    if (!previewScene) return;
    setOverlayStatus("working");
    try {
      const browserKind =
        inputKinds.find((k) => k.startsWith("browser_source")) ||
        "browser_source";
      const result = await ensureOverlaySource(previewScene, browserKind);
      setOverlayStatus(result);
      await refreshScenes();
    } catch {
      setOverlayStatus("error");
    }
  };

  const statusColor =
    status === "connected"
      ? "bg-green-500"
      : status === "connecting"
        ? "bg-yellow-500"
        : "bg-red-500";

  const overlayButtonLabel =
    overlayStatus === "working"
      ? "Adding…"
      : overlayStatus === "created"
        ? "Overlay added ✓"
        : overlayStatus === "exists"
          ? "Already in scene ✓"
          : overlayStatus === "error"
            ? "Failed — try again"
            : "Enable Overlay in OBS";

  const [showAddAudio, setShowAddAudio] = useState(false);
  const loadAudioFor = useAudioStore((s) => s.loadFor);

  useEffect(() => {
    loadAudioFor(sources.map((s) => s.sourceName));
  }, [sources]);

  // Shared monitor size — dragging the Preview's corner handle resizes both,
  // since Program must always mirror Preview's dimensions.
  const [monitorSize, setMonitorSize] = useState({ width: 320, height: 180 });

  const handleMonitorResizeStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = monitorSize.width;
    const startHeight = monitorSize.height;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const nextWidth = clamp(
        startWidth + (moveEvent.clientX - startX),
        MIN_MONITOR_WIDTH,
        MAX_MONITOR_WIDTH,
      );
      const nextHeight = clamp(
        startHeight + (moveEvent.clientY - startY),
        MIN_MONITOR_HEIGHT,
        MAX_MONITOR_HEIGHT,
      );
      setMonitorSize({ width: nextWidth, height: nextHeight });
    };

    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-neutral-950 text-neutral-100">
      {/* Header */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-neutral-800 px-4 py-2.5">
        <h1 className="text-base font-semibold tracking-tight">BeaconCast</h1>
        <div className="flex flex-wrap items-center gap-3">
          <StreamRecordPanel />
          <div className="flex items-center gap-1.5 text-xs text-neutral-400">
            <span className={`h-2 w-2 rounded-full ${statusColor}`} />
            OBS: {status}
          </div>
          <button
            onClick={refreshScenes}
            className="text-xs text-neutral-400 transition hover:text-neutral-100"
          >
            Refresh
          </button>
          <button
            onClick={() => setShowTemplates(true)}
            className="text-xs text-neutral-400 transition hover:text-neutral-100"
          >
            Templates
          </button>
          <button
            onClick={onOpenSettings}
            className="text-xs text-neutral-400 transition hover:text-neutral-100"
          >
            Settings
          </button>
        </div>
      </header>

      {lastError && (
        <div className="shrink-0 border-b border-red-900 bg-red-950/50 px-4 py-1.5 text-xs text-red-300">
          {lastError}
        </div>
      )}

      {/* Live monitors — drag the Preview's corner handle to resize; Program always matches */}
      <div className="flex shrink-0 flex-wrap items-start gap-3 overflow-x-auto border-b border-neutral-800 p-3">
        <div>
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-yellow-500">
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
            style={{ width: monitorSize.width, height: monitorSize.height }}
            className="relative cursor-pointer overflow-hidden rounded-lg border-2 border-yellow-500 bg-black shadow-lg transition hover:brightness-110"
            title="Double-click to pop out"
          >
            {previewFrame ? (
              <img
                src={previewFrame}
                alt="Preview"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-neutral-600">
                No signal
              </div>
            )}
            <div
              onPointerDown={handleMonitorResizeStart}
              onDoubleClick={(e) => e.stopPropagation()}
              title="Drag to resize"
              className="absolute bottom-0 right-0 flex h-5 w-5 cursor-nwse-resize items-center justify-center rounded-tl bg-neutral-950/70 text-neutral-400 transition hover:text-neutral-100"
            >
              <span className="text-[10px] leading-none">⇲</span>
            </div>
          </div>
        </div>
        <div>
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-red-500">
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
            style={{ width: monitorSize.width, height: monitorSize.height }}
            className="cursor-pointer overflow-hidden rounded-lg border-2 border-red-600 bg-black shadow-lg transition hover:brightness-110"
            title="Double-click to pop out"
          >
            {programFrame ? (
              <img
                src={programFrame}
                alt="Program"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-neutral-600">
                No signal
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Control area — compact grid, no page-level scrolling */}
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        {/* Column 1: Scenes + Graphics */}
        <section className="flex min-h-0 min-w-0 flex-col gap-3 overflow-y-auto rounded-lg border border-neutral-800/60 bg-neutral-900/30 p-3">
          {/* Scenes */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                Scenes
              </h2>
              <button
                onClick={() => setShowNewScene(true)}
                className="text-[10px] text-neutral-400 transition hover:text-neutral-100"
              >
                + New Scene
              </button>
            </div>
            {scenes.length === 0 ? (
              <p className="rounded-lg border border-dashed border-neutral-800 p-3 text-center text-xs text-neutral-600">
                No scenes yet — create one to get started
              </p>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5">
                {scenes.map((scene) => (
                  <div key={scene.sceneName} className="group relative">
                    <button
                      onClick={() => setPreview(scene.sceneName)}
                      className={`w-full truncate rounded-lg border px-4 py-3 text-left text-sm font-medium transition ${
                        previewScene === scene.sceneName
                          ? "border-yellow-500 bg-yellow-500/10 text-yellow-100"
                          : "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-600 hover:bg-neutral-800/70"
                      }`}
                      title={scene.sceneName}
                    >
                      {scene.sceneName}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          window.confirm(
                            `Delete scene "${scene.sceneName}"? This cannot be undone.`,
                          )
                        ) {
                          deleteScene(scene.sceneName);
                        }
                      }}
                      className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white group-hover:flex hover:bg-red-500"
                      title="Delete scene"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Graphics */}
          <div>
            <h2 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Graphics
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setShowTickerConfig(true)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  ticker.visible
                    ? "border-red-600 bg-red-600/10 text-red-400"
                    : "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-neutral-500"
                }`}
              >
                {ticker.visible && "● "}Ticker
              </button>
              <button
                onClick={() => setShowLogoConfig(true)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  logo.visible
                    ? "border-red-600 bg-red-600/10 text-red-400"
                    : "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-neutral-500"
                }`}
              >
                {logo.visible && "● "}Logo
              </button>

              <span className="mx-0.5 h-4 w-px bg-neutral-800" />

              <button
                onClick={handleEnableOverlay}
                disabled={!previewScene || overlayStatus === "working"}
                className="rounded-full border border-cyan-700 px-2.5 py-1 text-[11px] font-medium text-cyan-400 transition hover:bg-cyan-950 disabled:opacity-40"
              >
                {overlayButtonLabel}
              </button>
            </div>
          </div>
        </section>

        {/* Column 2: Sources + Audio Mixer */}
        <section className="flex min-h-0 min-w-0 flex-col gap-3 overflow-y-auto rounded-lg border border-neutral-800/60 bg-neutral-900/30 p-3">
          {/* Sources */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <h2 className="truncate text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                Sources{" "}
                <span className="text-neutral-600">
                  — {previewScene ?? "no scene selected"}
                </span>
              </h2>
              {previewScene && (
                <button
                  onClick={() => setShowAddSource(true)}
                  className="shrink-0 text-[10px] text-neutral-400 transition hover:text-neutral-100"
                >
                  + Add Source
                </button>
              )}
            </div>
            {sources.length === 0 ? (
              <p className="rounded-lg border border-dashed border-neutral-800 p-3 text-center text-xs text-neutral-600">
                No sources in this scene yet
              </p>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
                {sources.map((s) => (
                  <div key={s.sourceName} className="group relative">
                    <button
                      onClick={() => setPreviewingSource(s)}
                      className={`w-full truncate rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        s.sceneItemEnabled
                          ? "border-red-600 bg-red-600/10 text-red-400"
                          : "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-neutral-500"
                      }`}
                      title={s.sourceName}
                    >
                      {s.sceneItemEnabled && "● "}
                      {s.sourceName}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          previewScene &&
                          window.confirm(
                            `Delete source "${s.sourceName}"? This cannot be undone.`,
                          )
                        ) {
                          deleteSource(s.sourceName, previewScene);
                        }
                      }}
                      className="absolute -right-1.5 -top-1.5 hidden h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] text-white group-hover:flex hover:bg-red-500"
                      title="Delete source"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {previewScene && (
            <AudioMixerPanel
              sceneName={previewScene}
              onAddDevice={() => setShowAddAudio(true)}
            />
          )}
        </section>

        {/* Column 3: Take button */}
        <div className="flex shrink-0 items-center justify-center lg:flex-col lg:px-2">
          <button
            onClick={take}
            disabled={status !== "connected"}
            className="rounded-full bg-red-600 px-8 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg transition hover:bg-red-500 disabled:opacity-40"
          >
            Take
          </button>
        </div>
      </main>

      {showAddAudio && previewScene && (
        <AddAudioSourceModal
          sceneName={previewScene}
          onClose={() => setShowAddAudio(false)}
        />
      )}

      {/* Modals */}
      {previewingSource && previewScene && (
        <SourcePreviewModal
          sceneName={previewScene}
          sourceName={previewingSource.sourceName}
          sceneItemId={previewingSource.sceneItemId}
          onClose={() => setPreviewingSource(null)}
          onTakeLive={() =>
            setActive(previewScene, previewingSource.sceneItemId)
          }
        />
      )}
      {showNewScene && <NewSceneModal onClose={() => setShowNewScene(false)} />}
      {showAddSource && previewScene && (
        <AddSourceModal
          sceneName={previewScene}
          onClose={() => setShowAddSource(false)}
        />
      )}
      {showTickerConfig && (
        <TickerConfigModal onClose={() => setShowTickerConfig(false)} />
      )}
      {showLogoConfig && (
        <LogoConfigModal
          onClose={() => setShowLogoConfig(false)}
          previewFrame={programFrame ?? previewFrame}
        />
      )}
      {showTemplates && (
        <TemplatesModal onClose={() => setShowTemplates(false)} />
      )}
    </div>
  );
}
