import { create } from "zustand";
import type { OBSSource } from "../types/beaconcast";

interface CameraState {
  sources: OBSSource[];
  loadForScene: (sceneName: string) => Promise<void>;
}

export const useCameraStore = create<CameraState>((set) => ({
  sources: [],
  loadForScene: async (sceneName) => {
    const sources = await window.beaconcast.obs.listSources(sceneName);
    set({
      sources: sources.filter(
        (s) =>
          s.sourceType.toLowerCase().includes("input") ||
          s.sourceType.toLowerCase().includes("camera"),
      ),
    });
  },
}));
