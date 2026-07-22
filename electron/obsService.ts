import OBSWebSocket from "obs-websocket-js";
import store from "./store";

export type OBSStatus = "connected" | "disconnected" | "connecting" | "error";

const obs = new OBSWebSocket();
let status: OBSStatus = "disconnected";
const statusListeners: Array<(status: OBSStatus) => void> = [];
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let sceneListChangeCallback: (() => void) | null = null;
let currentProgramSceneName = "";
let currentPreviewSceneName = "";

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

export function onSceneListChange(callback: () => void) {
  sceneListChangeCallback = callback;
}

export function getCachedProgramScene() {
  return currentProgramSceneName;
}
export function getCachedPreviewScene() {
  return currentPreviewSceneName;
}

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

obs.on("SceneItemCreated", () => sceneListChangeCallback?.());
obs.on("SceneItemRemoved", () => sceneListChangeCallback?.());
obs.on("SceneItemListReindexed", () => sceneListChangeCallback?.());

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

async function attemptConnect(): Promise<{ ok: boolean; error?: string }> {
  const { host, port, password } = store.get("obs");

  setStatus("connecting");
  try {
    await obs.connect(`ws://${host}:${port}`, password || undefined);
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

// Auto-reconnect: OBS may close during a live service (crash/restart) — this is critical
// for the "must survive 2-3 hour services" requirement.
obs.on("ConnectionClosed", () => {
  setStatus("disconnected");
  scheduleReconnect();
});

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

export async function listScenes() {
  const response = await obs.call("GetSceneList");
  console.log("RAW GetSceneList RESPONSE:", JSON.stringify(response, null, 2));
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

export async function listSources(sceneName: string) {
  const { sceneItems } = await obs.call("GetSceneItemList", { sceneName });
  return sceneItems.map((item) => ({
    sourceName: item.sourceName as string,
    sourceType: item.sourceType as string,
  }));
}
