import Store from "electron-store";

interface BeaconCastConfig {
  obs: {
    host: string;
    port: number;
    password: string;
  };
  users: Array<{
    id: string;
    username: string;
    passwordHash: string;
    role: "admin" | "operator";
  }>;
}

export interface Template {
  id: string;
  name: string;
  createdAt: number;
  scenes: {
    sceneName: string;
    sources: {
      sourceName: string;
      inputKind: string;
      settings: Record<string, unknown>;
      transform: {
        xPct: number;
        yPct: number;
        wPct: number;
        hPct: number;
      } | null;
    }[];
  }[];
}

interface BeaconCastConfig {
  obs: { host: string; port: number; password: string };
  users: Array<{
    id: string;
    username: string;
    passwordHash: string;
    role: "admin" | "operator";
  }>;
  templates: Template[];
  overlay: {
    ticker: Record<string, unknown>;
    lowerThird: Record<string, unknown>;
    logo: Record<string, unknown>;
  };
}

const store = new Store<BeaconCastConfig>({
  defaults: {
    obs: { host: "127.0.0.1", port: 4455, password: "" },
    users: [],
    templates: [],
    overlay: { ticker: {}, lowerThird: {}, logo: {} },
  },
  name: "beaconcast-config",
});

export default store;
