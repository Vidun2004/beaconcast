import { create } from "zustand";

interface TickerState {
  visible: boolean;
  text: string;
  speed: number;
  position: "top" | "bottom";
  direction: "ltr" | "rtl";
  fontSize: number;
  textColor: string;
  bgColor: string;
  bgOpacity: number;
  fontFamily: string;
}
interface LowerThirdState {
  visible: boolean;
  title: string;
  subtitle: string;
}
interface LogoState {
  visible: boolean;
  url: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  opacity: number;
  animation: "none" | "spin" | "pulse" | "bounce";
  speed: number;
  direction: "cw" | "ccw";
}

interface OverlayStoreState {
  ticker: TickerState;
  lowerThird: LowerThirdState;
  logo: LogoState;
  overlayURL: string;
  load: () => Promise<void>;
  setTicker: (patch: Partial<TickerState>) => Promise<void>;
  setLowerThird: (patch: Partial<LowerThirdState>) => Promise<void>;
  setLogo: (patch: Partial<LogoState>) => Promise<void>;
  uploadLogo: (filePath: string) => Promise<string>;
  ensureOverlaySource: (
    sceneName: string,
    inputKind: string,
  ) => Promise<"created" | "exists">;
}

export const useOverlayStore = create<OverlayStoreState>((set, get) => ({
  ticker: {
    visible: false,
    text: "",
    speed: 20,
    position: "bottom",
    direction: "ltr",
    fontSize: 28,
    textColor: "#ffffff",
    bgColor: "#0a0a0f",
    bgOpacity: 0.85,
    fontFamily: "Segoe UI, Arial, sans-serif",
  },
  lowerThird: { visible: false, title: "", subtitle: "" },
  logo: {
    visible: false,
    url: "",
    xPct: 0.02,
    yPct: 0.02,
    wPct: 0.12,
    hPct: 0.12,
    opacity: 1,
    animation: "none",
    speed: 3,
    direction: "cw",
  },
  overlayURL: "",

  load: async () => {
    const state = await window.beaconcast.overlay.getState();
    const overlayURL = await window.beaconcast.overlay.getURL();
    set({
      ticker: state.ticker as TickerState,
      lowerThird: state.lowerThird,
      logo: state.logo,
      overlayURL,
    });
  },
  setTicker: async (patch) => {
    await window.beaconcast.overlay.updateTicker(patch);
    set({ ticker: { ...get().ticker, ...patch } });
  },
  setLowerThird: async (patch) => {
    await window.beaconcast.overlay.updateLowerThird(patch);
    set({ lowerThird: { ...get().lowerThird, ...patch } });
  },
  setLogo: async (patch) => {
    await window.beaconcast.overlay.updateLogo(patch);
    set({ logo: { ...get().logo, ...patch } });
  },
  uploadLogo: async (filePath) =>
    window.beaconcast.overlay.uploadLogo(filePath),
  ensureOverlaySource: async (sceneName, inputKind) => {
    const url = get().overlayURL;
    try {
      await window.beaconcast.obs.createSource(
        sceneName,
        "BeaconCast Overlay",
        inputKind,
        {
          url,
          width: 1920,
          height: 1080,
        },
      );
      return "created";
    } catch (err) {
      // OBS throws if a source with this name already exists in the scene — that's fine, it just means it's already set up
      if (err instanceof Error && err.message.toLowerCase().includes("exist"))
        return "exists";
      throw err;
    }
  },
}));
