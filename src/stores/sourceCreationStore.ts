import { create } from "zustand";

interface PropertyItem {
  itemName: string;
  itemValue: string;
}

interface SourceCreationState {
  inputKinds: string[];
  loadKinds: () => Promise<void>;
  createCameraSource: (
    sceneName: string,
    sourceName: string,
    cameraKind: string,
  ) => Promise<{ items: PropertyItem[]; sceneItemId: number }>;
  applyDevice: (
    sceneName: string,
    sourceName: string,
    sceneItemId: number,
    deviceId: string,
  ) => Promise<void>;
  createSimpleSource: (
    sceneName: string,
    sourceName: string,
    inputKind: string,
    settings: Record<string, unknown>,
  ) => Promise<void>;
  removeSource: (sourceName: string) => Promise<void>;
}

export const useSourceCreationStore = create<SourceCreationState>((set) => ({
  inputKinds: [],

  loadKinds: async () => {
    const inputKinds = await window.beaconcast.obs.listInputKinds();
    set({ inputKinds });
  },

  createCameraSource: async (sceneName, sourceName, cameraKind) => {
    const sceneItemId = await window.beaconcast.obs.createSource(
      sceneName,
      sourceName,
      cameraKind,
      {},
    );
    const items = await window.beaconcast.obs.getPropertyItems(
      sourceName,
      "video_device_id",
    );
    return { items, sceneItemId };
  },

  applyDevice: async (sceneName, sourceName, sceneItemId, deviceId) => {
    await window.beaconcast.obs.setInputSettings(sourceName, {
      video_device_id: deviceId,
    });
    await window.beaconcast.obs.fitSourceToScreen(sceneName, sceneItemId);
  },

  createSimpleSource: async (sceneName, sourceName, inputKind, settings) => {
    const sceneItemId = await window.beaconcast.obs.createSource(
      sceneName,
      sourceName,
      inputKind,
      settings,
    );
    await window.beaconcast.obs.fitSourceToScreen(sceneName, sceneItemId);
  },

  removeSource: async (sourceName) => {
    await window.beaconcast.obs.removeInput(sourceName);
  },
}));
