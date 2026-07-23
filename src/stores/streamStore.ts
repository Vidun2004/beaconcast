import { create } from "zustand";
import type { StreamStats, RecordStats } from "../types/beaconcast";

interface StreamState {
  stream: StreamStats | null;
  record: RecordStats | null;
  busy: boolean;
  error: string | null;
  init: () => void;
  toggleStream: () => Promise<void>;
  toggleRecord: () => Promise<void>;
  toggleRecordPause: () => Promise<void>;
}

let initialized = false;

export const useStreamStore = create<StreamState>((set, get) => ({
  stream: null,
  record: null,
  busy: false,
  error: null,

  init: () => {
    if (initialized) return;
    initialized = true;
    window.beaconcast.obs.onStats(({ stream, record }) =>
      set({ stream, record }),
    );
  },

  toggleStream: async () => {
    set({ busy: true, error: null });
    try {
      if (get().stream?.outputActive) {
        await window.beaconcast.obs.stopStream();
      } else {
        await window.beaconcast.obs.startStream();
      }
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Stream action failed",
      });
    } finally {
      set({ busy: false });
    }
  },

  toggleRecord: async () => {
    set({ busy: true, error: null });
    try {
      if (get().record?.outputActive) {
        await window.beaconcast.obs.stopRecord();
      } else {
        await window.beaconcast.obs.startRecord();
      }
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Recording action failed",
      });
    } finally {
      set({ busy: false });
    }
  },

  toggleRecordPause: async () => {
    try {
      if (get().record?.outputPaused) {
        await window.beaconcast.obs.resumeRecord();
      } else {
        await window.beaconcast.obs.pauseRecord();
      }
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to pause/resume",
      });
    }
  },
}));
