import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("beaconcast", {
  auth: {
    login: (username: string, password: string) =>
      ipcRenderer.invoke("auth:login", username, password),
    createUser: (
      username: string,
      password: string,
      role: "admin" | "operator",
    ) => ipcRenderer.invoke("auth:createUser", username, password, role),
    hasUsers: () => ipcRenderer.invoke("auth:hasUsers"),
  },
  obs: {
    connect: () => ipcRenderer.invoke("obs:connect"),
    disconnect: () => ipcRenderer.invoke("obs:disconnect"),
    getStatus: () => ipcRenderer.invoke("obs:getStatus"),
    listScenes: () => ipcRenderer.invoke("obs:listScenes"),
    getCurrentProgramScene: () =>
      ipcRenderer.invoke("obs:getCurrentProgramScene"),
    getCurrentPreviewScene: () =>
      ipcRenderer.invoke("obs:getCurrentPreviewScene"),
    setPreviewScene: (sceneName: string) =>
      ipcRenderer.invoke("obs:setPreviewScene", sceneName),
    triggerTransition: () => ipcRenderer.invoke("obs:triggerTransition"),
    listSources: (sceneName: string) =>
      ipcRenderer.invoke("obs:listSources", sceneName),
    onStatusChange: (callback: (status: string) => void) => {
      ipcRenderer.on("obs:status-changed", (_e, status: string) =>
        callback(status),
      );
    },
    onScenesChanged: (callback: () => void) => {
      ipcRenderer.on("obs:scenes-changed", () => callback());
    },
  },
  settings: {
    getOBSConfig: () => ipcRenderer.invoke("settings:getOBSConfig"),
    setOBSConfig: (config: { host: string; port: number; password: string }) =>
      ipcRenderer.invoke("settings:setOBSConfig", config),
  },
  overlay: {
    getState: () => ipcRenderer.invoke("overlay:getState"),
    getURL: () => ipcRenderer.invoke("overlay:getURL"),
    updateTicker: (
      patch: Partial<{ visible: boolean; text: string; speed: number }>,
    ) => ipcRenderer.invoke("overlay:updateTicker", patch),
    updateLowerThird: (
      patch: Partial<{ visible: boolean; title: string; subtitle: string }>,
    ) => ipcRenderer.invoke("overlay:updateLowerThird", patch),
  },
  preview: {
    onFrame: (
      callback: (data: {
        preview: string | null;
        program: string | null;
      }) => void,
    ) => {
      ipcRenderer.on("preview:frame", (_e, data) => callback(data));
    },
  },
});
