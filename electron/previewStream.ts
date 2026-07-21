import * as obsService from "./obsService";

const FPS = 30;
const INTERVAL_MS = 1000 / FPS;

let loopHandle: ReturnType<typeof setTimeout> | null = null;
let inFlight = false;

export function startPreviewLoop(
  onFrame: (preview: string | null, program: string | null) => void,
) {
  if (loopHandle) return; // already running
  loopHandle = setInterval(async () => {
    if (inFlight) return; // skip a tick rather than pile up requests if OBS is slow
    inFlight = true;
    try {
      const previewScene = obsService.getCachedPreviewScene();
      const programScene = obsService.getCachedProgramScene();

      const [preview, program] = await Promise.all([
        obsService.captureScreenshot(previewScene),
        obsService.captureScreenshot(programScene),
      ]);

      onFrame(preview, program);
    } finally {
      inFlight = false;
    }
  }, INTERVAL_MS);
}

export function stopPreviewLoop() {
  if (loopHandle) {
    clearInterval(loopHandle);
    loopHandle = null;
  }
}
