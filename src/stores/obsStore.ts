import { create } from "zustand";
import type { OBSSceneItem } from "../types/beaconcast";
import { useCameraStore } from "./cameraStore";

interface OBSState {
  status: "connected" | "disconnected" | "connecting" | "error";
  scenes: OBSSceneItem[];
  previewScene: string | null;
  programScene: string | null;
  lastError: string | null;
  connect: () => Promise<void>;
  refreshScenes: () => Promise<void>;
  setPreview: (sceneName: string) => Promise<void>;
  take: () => Promise<void>;
  initStatusListener: () => void;
  createScene: (sceneName: string) => Promise<void>;
  deleteScene: (sceneName: string) => Promise<void>;
}

export const useOBSStore = create<OBSState>((set, get) => ({
  status: "disconnected",
  scenes: [],
  previewScene: null,
  programScene: null,
  lastError: null,

  connect: async () => {
    const current = get().status;
    if (current === "connected" || current === "connecting") return;
    set({ status: "connecting", lastError: null });
    const result = await window.beaconcast.obs.connect();
    if (result.ok) {
      await get().refreshScenes();
    } else {
      set({ lastError: result.error ?? "Failed to connect to OBS" });
    }
  },

  refreshScenes: async () => {
    try {
      const scenes = await window.beaconcast.obs.listScenes();
      const previewScene = await window.beaconcast.obs.getCurrentPreviewScene();
      const programScene = await window.beaconcast.obs.getCurrentProgramScene();
      set({ scenes, previewScene, programScene, lastError: null });
      if (previewScene) {
        useCameraStore.getState().loadForScene(previewScene);
      }
    } catch (err) {
      set({
        lastError: err instanceof Error ? err.message : "Failed to load scenes",
      });
    }
  },

  setPreview: async (sceneName) => {
    try {
      await window.beaconcast.obs.setPreviewScene(sceneName);
      set({ previewScene: sceneName, lastError: null });
      useCameraStore.getState().loadForScene(sceneName);
    } catch (err) {
      set({
        lastError:
          err instanceof Error ? err.message : "Failed to set preview scene",
      });
    }
  },

  take: async () => {
    try {
      await window.beaconcast.obs.triggerTransition();
      const programScene = await window.beaconcast.obs.getCurrentProgramScene();
      set({ programScene, lastError: null });
    } catch (err) {
      set({
        lastError: err instanceof Error ? err.message : "Failed to transition",
      });
    }
  },

  initStatusListener: () => {
    window.beaconcast.obs.onStatusChange((status) => {
      set({ status: status as OBSState["status"] });
    });
    window.beaconcast.obs.onScenesChanged(() => {
      get().refreshScenes();
    });
  },

  createScene: async (sceneName: string) => {
    try {
      await window.beaconcast.obs.createScene(sceneName);
      await get().refreshScenes();
    } catch (err) {
      set({
        lastError:
          err instanceof Error ? err.message : "Failed to create scene",
      });
    }
  },

  deleteScene: async (sceneName: string) => {
    try {
      await window.beaconcast.obs.removeScene(sceneName);
      await get().refreshScenes();
    } catch (err) {
      set({
        lastError:
          err instanceof Error ? err.message : "Failed to delete scene",
      });
    }
  },
}));
