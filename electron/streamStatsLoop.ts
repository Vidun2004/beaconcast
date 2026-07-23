import * as obsService from "./obsService";

let handle: ReturnType<typeof setTimeout> | null = null;

export function startStatsLoop(
  onStats: (stream: unknown, record: unknown) => void,
) {
  if (handle) return;
  handle = setInterval(async () => {
    try {
      const stream = await obsService.getStreamStatus();
      const record = await obsService.getRecordStatus();
      onStats(stream, record);
    } catch {
      // OBS not connected yet — skip this tick silently
    }
  }, 1000);
}

export function stopStatsLoop() {
  if (handle) {
    clearInterval(handle);
    handle = null;
  }
}
