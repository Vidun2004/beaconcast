import { create } from "zustand";
import type { OBSSource } from "../types/beaconcast";

interface CameraState {
  sources: OBSSource[];
  lastError: string | null;
  loadForScene: (sceneName: string) => Promise<void>;
  setActive: (sceneName: string, sceneItemId: number) => Promise<void>;
}

export const useCameraStore = create<CameraState>((set, get) => ({
  sources: [],
  lastError: null,

  loadForScene: async (sceneName) => {
    try {
      const sources = await window.beaconcast.obs.listSources(sceneName);
      set({ sources, lastError: null });
    } catch (err) {
      set({
        lastError:
          err instanceof Error ? err.message : "Failed to load sources",
      });
    }
  },

  setActive: async (sceneName, sceneItemId) => {
    try {
      await window.beaconcast.obs.setActiveSource(sceneName, sceneItemId);
      set({
        sources: get().sources.map((s) => ({
          ...s,
          sceneItemEnabled: s.sceneItemId === sceneItemId,
        })),
        lastError: null,
      });
    } catch (err) {
      set({
        lastError:
          err instanceof Error ? err.message : "Failed to switch camera",
      });
    }
  },
}));
