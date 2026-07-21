import { create } from "zustand";

interface PreviewFrameState {
  previewFrame: string | null;
  programFrame: string | null;
  init: () => void;
}

let initialized = false;

export const usePreviewFrameStore = create<PreviewFrameState>((set) => ({
  previewFrame: null,
  programFrame: null,
  init: () => {
    if (initialized) return;
    initialized = true;
    window.beaconcast.preview.onFrame(({ preview, program }) => {
      set({ previewFrame: preview, programFrame: program });
    });
  },
}));
