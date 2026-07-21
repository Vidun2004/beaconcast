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

const store = new Store<BeaconCastConfig>({
  defaults: {
    obs: { host: "127.0.0.1", port: 4455, password: "" },
    users: [],
  },
  name: "beaconcast-config",
});

export default store;
