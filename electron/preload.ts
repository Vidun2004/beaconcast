import { contextBridge, ipcRenderer, webUtils } from "electron";
import { StreamStats, RecordStats } from "../src/types/beaconcast";

contextBridge.exposeInMainWorld("beaconcast", {
  files: {
    getPath: (file: File) => webUtils.getPathForFile(file),
  },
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
    createScene: (sceneName: string) =>
      ipcRenderer.invoke("obs:createScene", sceneName),
    removeScene: (sceneName: string) =>
      ipcRenderer.invoke("obs:removeScene", sceneName),
    listInputKinds: () => ipcRenderer.invoke("obs:listInputKinds"),
    createSource: (
      sceneName: string,
      sourceName: string,
      inputKind: string,
      settings: Record<string, unknown>,
    ) =>
      ipcRenderer.invoke(
        "obs:createSource",
        sceneName,
        sourceName,
        inputKind,
        settings,
      ),
    getPropertyItems: (inputName: string, propertyName: string) =>
      ipcRenderer.invoke("obs:getPropertyItems", inputName, propertyName),
    setInputSettings: (inputName: string, settings: Record<string, unknown>) =>
      ipcRenderer.invoke("obs:setInputSettings", inputName, settings),
    removeInput: (inputName: string) =>
      ipcRenderer.invoke("obs:removeInput", inputName),
    setActiveSource: (sceneName: string, sceneItemId: number) =>
      ipcRenderer.invoke("obs:setActiveSource", sceneName, sceneItemId),
    captureSource: (sourceName: string) =>
      ipcRenderer.invoke("obs:captureSource", sourceName),
    fitSourceToScreen: (sceneName: string, sceneItemId: number) =>
      ipcRenderer.invoke("obs:fitSourceToScreen", sceneName, sceneItemId),
    getInputSettings: (inputName: string) =>
      ipcRenderer.invoke("obs:getInputSettings", inputName),
    getSceneItemTransform: (sceneName: string, sceneItemId: number) =>
      ipcRenderer.invoke("obs:getSceneItemTransform", sceneName, sceneItemId),
    setSceneItemBox: (
      sceneName: string,
      sceneItemId: number,
      box: { xPct: number; yPct: number; wPct: number; hPct: number },
    ) => ipcRenderer.invoke("obs:setSceneItemBox", sceneName, sceneItemId, box),
    startStream: () => ipcRenderer.invoke("obs:startStream"),
    stopStream: () => ipcRenderer.invoke("obs:stopStream"),
    startRecord: () => ipcRenderer.invoke("obs:startRecord"),
    stopRecord: () => ipcRenderer.invoke("obs:stopRecord"),
    pauseRecord: () => ipcRenderer.invoke("obs:pauseRecord"),
    resumeRecord: () => ipcRenderer.invoke("obs:resumeRecord"),
    onStats: (
      callback: (data: { stream: StreamStats; record: RecordStats }) => void,
    ) => {
      ipcRenderer.on("obs:stats", (_e, data) => callback(data));
    },
    getInputVolume: (inputName: string) =>
      ipcRenderer.invoke("obs:getInputVolume", inputName),
    setInputVolume: (inputName: string, volumeDb: number) =>
      ipcRenderer.invoke("obs:setInputVolume", inputName, volumeDb),
    toggleInputMute: (inputName: string) =>
      ipcRenderer.invoke("obs:toggleInputMute", inputName),
    getInputMute: (inputName: string) =>
      ipcRenderer.invoke("obs:getInputMute", inputName),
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
    updateLogo: (patch: Record<string, unknown>) =>
      ipcRenderer.invoke("overlay:updateLogo", patch),
    uploadLogo: (filePath: string) =>
      ipcRenderer.invoke("overlay:uploadLogo", filePath),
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
  templates: {
    list: () => ipcRenderer.invoke("templates:list"),
    save: (name: string) => ipcRenderer.invoke("templates:save", name),
    load: (templateId: string) =>
      ipcRenderer.invoke("templates:load", templateId),
    loadClearExisting: (templateId: string) =>
      ipcRenderer.invoke("templates:loadClearExisting", templateId),
    delete: (templateId: string) =>
      ipcRenderer.invoke("templates:delete", templateId),
  },
});
