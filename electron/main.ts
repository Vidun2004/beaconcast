import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import * as authService from "./authService";
import * as obsService from "./obsService";
import store from "./store";
import * as overlayService from "./overlayServer";
import * as previewStream from "./previewStream";
import * as streamStatsLoop from "./streamStatsLoop";
import * as templateService from "./templateService";

let mainWindow: BrowserWindow | null = null;

function broadcastToAllWindows(channel: string, payload: unknown) {
  BrowserWindow.getAllWindows().forEach((win) =>
    win.webContents.send(channel, payload),
  );
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 900,
    backgroundColor: "#0b0d10",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({
    action: "allow",
    overrideBrowserWindowOptions: {
      width: 960,
      height: 540,
      backgroundColor: "#000000",
      webPreferences: {
        preload: path.join(__dirname, "preload.js"),
        contextIsolation: true,
        nodeIntegration: false,
      },
    },
  }));

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  obsService.onStatusChange((status) => {
    mainWindow?.webContents.send("obs:status-changed", status);
  });
  obsService.onSceneListChange(() => {
    mainWindow?.webContents.send("obs:scenes-changed");
  });
}

// Auth IPC
ipcMain.handle("auth:login", (_e, username: string, password: string) =>
  authService.login(username, password),
);
ipcMain.handle(
  "auth:createUser",
  (_e, username: string, password: string, role: "admin" | "operator") =>
    authService.createUser(username, password, role),
);
ipcMain.handle("auth:hasUsers", () => authService.hasUsers());

// OBS IPC
ipcMain.handle("obs:connect", () => obsService.connect());
ipcMain.handle("obs:disconnect", () => obsService.disconnect());
ipcMain.handle("obs:getStatus", () => obsService.getStatus());
ipcMain.handle("obs:listScenes", () => obsService.listScenes());
ipcMain.handle("obs:getCurrentProgramScene", () =>
  obsService.getCurrentProgramScene(),
);
ipcMain.handle("obs:getCurrentPreviewScene", () =>
  obsService.getCurrentPreviewScene(),
);
ipcMain.handle("obs:setPreviewScene", (_e, sceneName: string) =>
  obsService.setPreviewScene(sceneName),
);
ipcMain.handle("obs:triggerTransition", () => obsService.triggerTransition());
ipcMain.handle("obs:listSources", (_e, sceneName: string) =>
  obsService.listSources(sceneName),
);

ipcMain.handle("obs:createScene", (_e, sceneName: string) =>
  obsService.createScene(sceneName),
);

ipcMain.handle("obs:removeScene", (_e, sceneName: string) =>
  obsService.removeScene(sceneName),
);
ipcMain.handle("templates:loadClearExisting", (_e, templateId: string) =>
  templateService.loadTemplateClearExisting(templateId),
);
ipcMain.handle("obs:listInputKinds", () => obsService.listInputKinds());
ipcMain.handle(
  "obs:createSource",
  (
    _e,
    sceneName: string,
    sourceName: string,
    inputKind: string,
    settings: Record<string, unknown>,
  ) => obsService.createSource(sceneName, sourceName, inputKind, settings),
);
ipcMain.handle(
  "obs:getPropertyItems",
  (_e, inputName: string, propertyName: string) =>
    obsService.getPropertyItems(inputName, propertyName),
);
ipcMain.handle(
  "obs:setInputSettings",
  (_e, inputName: string, settings: Record<string, unknown>) =>
    obsService.setInputSettings(inputName, settings),
);
ipcMain.handle("obs:removeInput", (_e, inputName: string) =>
  obsService.removeInput(inputName),
);
ipcMain.handle(
  "obs:setActiveSource",
  (_e, sceneName: string, sceneItemId: number) =>
    obsService.setActiveSource(sceneName, sceneItemId),
);
ipcMain.handle("obs:captureSource", (_e, sourceName: string) =>
  obsService.captureScreenshot(sourceName, 640, 360, 70),
);

ipcMain.handle(
  "obs:fitSourceToScreen",
  (_e, sceneName: string, sceneItemId: number) =>
    obsService.fitSourceToScreen(sceneName, sceneItemId),
);

ipcMain.handle("obs:getInputSettings", (_e, inputName: string) =>
  obsService.getInputSettings(inputName),
);

ipcMain.handle(
  "obs:getSceneItemTransform",
  (_e, sceneName: string, sceneItemId: number) =>
    obsService.getSceneItemTransform(sceneName, sceneItemId),
);
ipcMain.handle(
  "obs:setSceneItemBox",
  (
    _e,
    sceneName: string,
    sceneItemId: number,
    box: { xPct: number; yPct: number; wPct: number; hPct: number },
  ) => obsService.setSceneItemBox(sceneName, sceneItemId, box),
);

ipcMain.handle("obs:startStream", () => obsService.startStream());
ipcMain.handle("obs:stopStream", () => obsService.stopStream());
ipcMain.handle("obs:startRecord", () => obsService.startRecord());
ipcMain.handle("obs:stopRecord", () => obsService.stopRecord());
ipcMain.handle("obs:pauseRecord", () => obsService.pauseRecord());
ipcMain.handle("obs:resumeRecord", () => obsService.resumeRecord());

ipcMain.handle("obs:getInputVolume", (_e, inputName: string) =>
  obsService.getInputVolume(inputName),
);
ipcMain.handle(
  "obs:setInputVolume",
  (_e, inputName: string, volumeDb: number) =>
    obsService.setInputVolume(inputName, volumeDb),
);
ipcMain.handle("obs:toggleInputMute", (_e, inputName: string) =>
  obsService.toggleInputMute(inputName),
);
ipcMain.handle("obs:getInputMute", (_e, inputName: string) =>
  obsService.getInputMute(inputName),
);

app.whenReady().then(() => {
  createWindow();
  overlayService.startOverlayServer();

  previewStream.startPreviewLoop((preview, program) => {
    broadcastToAllWindows("preview:frame", { preview, program });
  });

  streamStatsLoop.startStatsLoop((stream, record) => {
    broadcastToAllWindows("obs:stats", { stream, record });
  });
});

app.on("window-all-closed", () => {
  previewStream.stopPreviewLoop();
  streamStatsLoop.stopStatsLoop();
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Settings IPC
ipcMain.handle("settings:getOBSConfig", () => store.get("obs"));
ipcMain.handle(
  "settings:setOBSConfig",
  (_e, config: { host: string; port: number; password: string }) => {
    store.set("obs", config);
  },
);

// Overlay IPC
ipcMain.handle("overlay:getState", () => overlayService.getState());
ipcMain.handle("overlay:getURL", () => overlayService.getOverlayURL());
ipcMain.handle("overlay:updateTicker", (_e, patch) =>
  overlayService.updateTicker(patch),
);
ipcMain.handle("overlay:updateLowerThird", (_e, patch) =>
  overlayService.updateLowerThird(patch),
);

ipcMain.handle("overlay:updateLogo", (_e, patch) =>
  overlayService.updateLogo(patch),
);
ipcMain.handle("overlay:uploadLogo", (_e, filePath: string) =>
  overlayService.uploadLogo(filePath),
);

// Template IPC
ipcMain.handle("templates:list", () => templateService.listTemplates());
ipcMain.handle("templates:save", (_e, name: string) =>
  templateService.saveCurrentAsTemplate(name),
);
ipcMain.handle("templates:load", (_e, templateId: string) =>
  templateService.loadTemplate(templateId),
);
ipcMain.handle("templates:delete", (_e, templateId: string) =>
  templateService.deleteTemplate(templateId),
);
