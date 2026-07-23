/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from "react";
import { useStreamStore } from "../stores/streamStore";

function formatDuration(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function StreamRecordPanel() {
  const {
    stream,
    record,
    busy,
    toggleStream,
    toggleRecord,
    toggleRecordPause,
    init,
  } = useStreamStore();

  useEffect(() => {
    init();
  }, []);

  const isLive = stream?.outputActive ?? false;
  const isRecording = record?.outputActive ?? false;
  const isPaused = record?.outputPaused ?? false;

  return (
    <div className="flex items-center gap-3">
      {isLive && (
        <span className="text-xs text-neutral-400">
          {formatDuration(stream?.outputDuration ?? 0)}
          {(stream?.outputSkippedFrames ?? 0) > 0 && (
            <span className="ml-2 text-amber-400">
              {stream?.outputSkippedFrames} dropped
            </span>
          )}
        </span>
      )}
      {isRecording && (
        <span className="text-xs text-neutral-400">
          REC {formatDuration(record?.outputDuration ?? 0)}
        </span>
      )}

      {isRecording && (
        <button
          onClick={toggleRecordPause}
          className="rounded-md border border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
      )}

      <button
        onClick={toggleRecord}
        disabled={busy}
        className={`rounded-md px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
          isRecording
            ? "bg-neutral-700 text-white hover:bg-neutral-600"
            : "border border-neutral-700 text-neutral-300 hover:bg-neutral-800"
        }`}
      >
        {isRecording ? "Stop Recording" : "Record"}
      </button>

      <button
        onClick={toggleStream}
        disabled={busy}
        className={`rounded-md px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition disabled:opacity-40 ${
          isLive
            ? "bg-red-600 text-white hover:bg-red-500"
            : "bg-neutral-100 text-neutral-900 hover:bg-white"
        }`}
      >
        {isLive ? "● Live — End" : "Go Live"}
      </button>
    </div>
  );
}
