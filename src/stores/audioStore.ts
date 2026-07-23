import { create } from "zustand";

interface AudioSource {
  sourceName: string;
  volumeDb: number;
  muted: boolean;
}

interface AudioState {
  sources: AudioSource[];
  loadFor: (sourceNames: string[]) => Promise<void>;
  setVolume: (sourceName: string, volumeDb: number) => Promise<void>;
  toggleMute: (sourceName: string) => Promise<void>;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  sources: [],

  loadFor: async (sourceNames) => {
    const results = await Promise.all(
      sourceNames.map(async (name) => {
        try {
          const [{ inputVolumeDb }, muted] = await Promise.all([
            window.beaconcast.obs.getInputVolume(name),
            window.beaconcast.obs.getInputMute(name),
          ]);
          return { sourceName: name, volumeDb: inputVolumeDb, muted };
        } catch {
          return null;
        }
      }),
    );
    set({ sources: results.filter((r): r is AudioSource => r !== null) });
  },

  setVolume: async (sourceName, volumeDb) => {
    await window.beaconcast.obs.setInputVolume(sourceName, volumeDb);
    set({
      sources: get().sources.map((s) =>
        s.sourceName === sourceName ? { ...s, volumeDb } : s,
      ),
    });
  },

  toggleMute: async (sourceName) => {
    const muted = await window.beaconcast.obs.toggleInputMute(sourceName);
    set({
      sources: get().sources.map((s) =>
        s.sourceName === sourceName ? { ...s, muted } : s,
      ),
    });
  },
}));
