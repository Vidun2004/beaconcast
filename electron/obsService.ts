import OBSWebSocket from "obs-websocket-js";
import store from "./store";

// ─────────────────────────────────────────────────────────────
// Types & module state
// ─────────────────────────────────────────────────────────────

export type OBSStatus = "connected" | "disconnected" | "connecting" | "error";

const obs = new OBSWebSocket();
let status: OBSStatus = "disconnected";
const statusListeners: Array<(status: OBSStatus) => void> = [];
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let sceneListChangeCallback: (() => void) | null = null;
let currentProgramSceneName = "";
let currentPreviewSceneName = "";

// ─────────────────────────────────────────────────────────────
// Status
// ─────────────────────────────────────────────────────────────

function setStatus(newStatus: OBSStatus) {
  status = newStatus;
  statusListeners.forEach((cb) => cb(status));
}

export function onStatusChange(callback: (status: OBSStatus) => void) {
  statusListeners.push(callback);
}

export function getStatus(): OBSStatus {
  return status;
}

// ─────────────────────────────────────────────────────────────
// Connection (connect / disconnect / auto-reconnect)
// ─────────────────────────────────────────────────────────────

async function attemptConnect(): Promise<{ ok: boolean; error?: string }> {
  const { host, port, password } = store.get("obs");

  setStatus("connecting");
  try {
    await obs.connect(`ws://${host}:${port}`, password || undefined);

    try {
      await obs.call("SetStudioModeEnabled", { studioModeEnabled: true });
    } catch {
      // Non-fatal — some OBS setups may restrict this; Preview/Program
      // switching will still fail until Studio Mode is enabled manually in OBS.
    }

    setStatus("connected");
    await primeSceneCache();
    return { ok: true };
  } catch (err) {
    setStatus("error");
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Unknown OBS connection error",
    };
  }
}

export async function connect() {
  const result = await attemptConnect();
  return result;
}

export async function disconnect() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  await obs.disconnect();
  setStatus("disconnected");
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;
    if (status !== "connected") {
      const result = await attemptConnect();
      if (!result.ok) scheduleReconnect();
    }
  }, 3000);
}

// ─────────────────────────────────────────────────────────────
// Scene cache (program/preview scene names kept in sync via events)
// ─────────────────────────────────────────────────────────────

export function getCachedProgramScene() {
  return currentProgramSceneName;
}
export function getCachedPreviewScene() {
  return currentPreviewSceneName;
}

// Prime the cache right after a successful connect
async function primeSceneCache() {
  try {
    currentProgramSceneName = await getCurrentProgramScene();
  } catch {
    /* ignore */
  }
  try {
    currentPreviewSceneName = await getCurrentPreviewScene();
  } catch {
    /* ignore */
  }
}

export function onSceneListChange(callback: () => void) {
  sceneListChangeCallback = callback;
}

// ─────────────────────────────────────────────────────────────
// Scenes
// ─────────────────────────────────────────────────────────────

export async function removeScene(sceneName: string) {
  await obs.call("RemoveScene", { sceneName });
}
export async function setProgramScene(sceneName: string) {
  await obs.call("SetCurrentProgramScene", { sceneName });
}

export async function createScene(sceneName: string) {
  await obs.call("CreateScene", { sceneName });
}

export async function listScenes() {
  const response = await obs.call("GetSceneList");
  const { scenes } = response;
  return scenes as unknown as { sceneName: string; sceneIndex: number }[];
}

export async function getCurrentProgramScene() {
  const { currentProgramSceneName } = await obs.call("GetCurrentProgramScene");
  return currentProgramSceneName;
}

export async function getCurrentPreviewScene() {
  try {
    const { currentPreviewSceneName } = await obs.call(
      "GetCurrentPreviewScene",
    );
    return currentPreviewSceneName;
  } catch {
    // Studio Mode may be off; fall back to program scene
    return getCurrentProgramScene();
  }
}

export async function setPreviewScene(sceneName: string) {
  await obs.call("SetCurrentPreviewScene", { sceneName });
}

export async function triggerTransition() {
  await obs.call("TriggerStudioModeTransition");
}

// ─────────────────────────────────────────────────────────────
// Sources / inputs
// ─────────────────────────────────────────────────────────────

export async function listSources(sceneName: string) {
  const { sceneItems } = await obs.call("GetSceneItemList", { sceneName });
  return sceneItems.map((item) => ({
    sourceName: item.sourceName as string,
    sourceType: item.sourceType as string,
    sceneItemId: item.sceneItemId as number,
    sceneItemEnabled: item.sceneItemEnabled as boolean,
  }));
}

export async function listInputKinds(): Promise<string[]> {
  const { inputKinds } = await obs.call("GetInputKindList");
  return inputKinds as string[];
}

export async function getInputSettings(inputName: string) {
  const response = await obs.call("GetInputSettings", { inputName });
  return response as {
    inputSettings: Record<string, unknown>;
    inputKind: string;
  };
}

export async function setInputSettings(
  inputName: string,
  settings: Record<string, unknown>,
) {
  await obs.call("SetInputSettings", {
    inputName,
    inputSettings: settings as never,
  });
}

export async function createSource(
  sceneName: string,
  sourceName: string,
  inputKind: string,
  inputSettings: Record<string, unknown> = {},
): Promise<number> {
  const { sceneItemId } = await obs.call("CreateInput", {
    sceneName,
    inputName: sourceName,
    inputKind,
    inputSettings: inputSettings as never,
    sceneItemEnabled: true,
  });
  return sceneItemId as number;
}

export async function removeInput(inputName: string) {
  await obs.call("RemoveInput", { inputName });
}

export async function getPropertyItems(
  inputName: string,
  propertyName: string,
) {
  try {
    const response = await obs.call("GetInputPropertiesListPropertyItems", {
      inputName,
      propertyName,
    } as never);
    return (
      (
        response as {
          propertyItems?: { itemName: string; itemValue: string }[];
        }
      ).propertyItems ?? []
    );
  } catch (err) {
    console.error(
      `getPropertyItems(${inputName}, ${propertyName}) failed:`,
      err,
    );
    return [];
  }
}

// ─────────────────────────────────────────────────────────────
// Scene item transforms (position / size on canvas)
// ─────────────────────────────────────────────────────────────

export async function getSceneItemTransform(
  sceneName: string,
  sceneItemId: number,
) {
  const { sceneItemTransform } = await obs.call("GetSceneItemTransform", {
    sceneName,
    sceneItemId,
  });
  return sceneItemTransform as {
    positionX: number;
    positionY: number;
    boundsWidth: number;
    boundsHeight: number;
  };
}

export async function setSceneItemBox(
  sceneName: string,
  sceneItemId: number,
  box: { xPct: number; yPct: number; wPct: number; hPct: number },
  canvasWidth = 1920,
  canvasHeight = 1080,
) {
  await obs.call("SetSceneItemTransform", {
    sceneName,
    sceneItemId,
    sceneItemTransform: {
      boundsType: "OBS_BOUNDS_STRETCH",
      boundsAlignment: 0,
      positionX: box.xPct * canvasWidth,
      positionY: box.yPct * canvasHeight,
      boundsWidth: box.wPct * canvasWidth,
      boundsHeight: box.hPct * canvasHeight,
    },
  });
}

export async function fitSourceToScreen(
  sceneName: string,
  sceneItemId: number,
  canvasWidth = 1920,
  canvasHeight = 1080,
) {
  await obs.call("SetSceneItemTransform", {
    sceneName,
    sceneItemId,
    sceneItemTransform: {
      boundsType: "OBS_BOUNDS_STRETCH",
      boundsAlignment: 0,
      boundsWidth: canvasWidth,
      boundsHeight: canvasHeight,
      positionX: 0,
      positionY: 0,
    },
  });
}

// "Cut" — enable the clicked source, disable every sibling source in the same scene
export async function setActiveSource(sceneName: string, activeItemId: number) {
  const { sceneItems } = await obs.call("GetSceneItemList", { sceneName });
  await Promise.all(
    sceneItems.map((item) =>
      obs.call("SetSceneItemEnabled", {
        sceneName,
        sceneItemId: item.sceneItemId as number,
        sceneItemEnabled: item.sceneItemId === activeItemId,
      }),
    ),
  );
}

// ─────────────────────────────────────────────────────────────
// Screenshot
// ─────────────────────────────────────────────────────────────

export async function captureScreenshot(
  sourceName: string,
  width = 480,
  height = 270,
  quality = 60,
): Promise<string | null> {
  if (!sourceName || status !== "connected") return null;
  try {
    const { imageData } = await obs.call("GetSourceScreenshot", {
      sourceName,
      imageFormat: "jpeg",
      imageWidth: width,
      imageHeight: height,
      imageCompressionQuality: quality,
    });
    return imageData; // already a data: URI
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// Streaming & Recordings
// ─────────────────────────────────────────────────────────────

export async function startStream() {
  await obs.call("StartStream");
}
export async function stopStream() {
  await obs.call("StopStream");
}
export async function getStreamStatus() {
  return obs.call("GetStreamStatus");
}
export async function startRecord() {
  await obs.call("StartRecord");
}
export async function stopRecord() {
  await obs.call("StopRecord");
}
export async function pauseRecord() {
  await obs.call("PauseRecord");
}
export async function resumeRecord() {
  await obs.call("ResumeRecord");
}
export async function getRecordStatus() {
  return obs.call("GetRecordStatus");
}

// ─────────────────────────────────────────────────────────────
// Audio System
// ─────────────────────────────────────────────────────────────

export async function getInputVolume(inputName: string) {
  return obs.call("GetInputVolume", { inputName });
}
export async function setInputVolume(inputName: string, volumeDb: number) {
  await obs.call("SetInputVolume", { inputName, inputVolumeDb: volumeDb });
}
export async function toggleInputMute(inputName: string) {
  const { inputMuted } = await obs.call("ToggleInputMute", { inputName });
  return inputMuted;
}
export async function getInputMute(inputName: string) {
  const { inputMuted } = await obs.call("GetInputMute", { inputName });
  return inputMuted;
}

// ─────────────────────────────────────────────────────────────
// Event listeners
// ─────────────────────────────────────────────────────────────

// Auto-reconnect: OBS may close during a live service (crash/restart) — this is critical
// for the "must survive 2-3 hour services" requirement.
obs.on("ConnectionClosed", () => {
  setStatus("disconnected");
  scheduleReconnect();
});

obs.on("SceneListChanged", () => {
  sceneListChangeCallback?.();
});

obs.on("CurrentProgramSceneChanged", () => {
  sceneListChangeCallback?.();
});

obs.on("CurrentPreviewSceneChanged", () => {
  sceneListChangeCallback?.();
});

obs.on("CurrentProgramSceneChanged", (data) => {
  currentProgramSceneName = data.sceneName;
  sceneListChangeCallback?.();
});

obs.on("CurrentPreviewSceneChanged", (data) => {
  currentPreviewSceneName = data.sceneName;
  sceneListChangeCallback?.();
});

obs.on("SceneItemEnableStateChanged", () => sceneListChangeCallback?.());

obs.on("SceneItemCreated", () => sceneListChangeCallback?.());
obs.on("SceneItemRemoved", () => sceneListChangeCallback?.());
obs.on("SceneItemListReindexed", () => sceneListChangeCallback?.());
