import { create } from "zustand";

interface TickerState {
  visible: boolean;
  text: string;
  speed: number;
}

interface LowerThirdState {
  visible: boolean;
  title: string;
  subtitle: string;
}

interface OverlayStoreState {
  ticker: TickerState;
  lowerThird: LowerThirdState;
  overlayURL: string;
  load: () => Promise<void>;
  setTicker: (patch: Partial<TickerState>) => Promise<void>;
  setLowerThird: (patch: Partial<LowerThirdState>) => Promise<void>;
}

export const useOverlayStore = create<OverlayStoreState>((set, get) => ({
  ticker: { visible: false, text: "", speed: 20 },
  lowerThird: { visible: false, title: "", subtitle: "" },
  overlayURL: "",

  load: async () => {
    const state = await window.beaconcast.overlay.getState();
    const overlayURL = await window.beaconcast.overlay.getURL();
    set({ ticker: state.ticker, lowerThird: state.lowerThird, overlayURL });
  },

  setTicker: async (patch) => {
    await window.beaconcast.overlay.updateTicker(patch);
    set({ ticker: { ...get().ticker, ...patch } });
  },

  setLowerThird: async (patch) => {
    await window.beaconcast.overlay.updateLowerThird(patch);
    set({ lowerThird: { ...get().lowerThird, ...patch } });
  },
}));
