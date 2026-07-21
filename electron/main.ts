import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import * as authService from "./authService";
import * as obsService from "./obsService";
import store from "./store";
import * as overlayService from "./overlayServer";
import * as previewStream from "./previewStream";

let mainWindow: BrowserWindow | null = null;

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

app.whenReady().then(() => {
  createWindow();
  overlayService.startOverlayServer();

  previewStream.startPreviewLoop((preview, program) => {
    mainWindow?.webContents.send("preview:frame", { preview, program });
  });
});

app.on("window-all-closed", () => {
  previewStream.stopPreviewLoop();
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle("settings:getOBSConfig", () => store.get("obs"));
ipcMain.handle(
  "settings:setOBSConfig",
  (_e, config: { host: string; port: number; password: string }) => {
    store.set("obs", config);
  },
);

ipcMain.handle("overlay:getState", () => overlayService.getState());
ipcMain.handle("overlay:getURL", () => overlayService.getOverlayURL());
ipcMain.handle("overlay:updateTicker", (_e, patch) =>
  overlayService.updateTicker(patch),
);
ipcMain.handle("overlay:updateLowerThird", (_e, patch) =>
  overlayService.updateLowerThird(patch),
);
