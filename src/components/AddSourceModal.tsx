/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useSourceCreationStore } from "../stores/sourceCreationStore";
import { useCameraStore } from "../stores/cameraStore";
import { useOverlayStore } from "@/stores/overlayStore";

type SourceTab = "camera" | "image" | "browser" | "color" | "ticker" | "logo";
interface PropertyItem {
  itemName: string;
  itemValue: string;
}

function hexToOBSColor(hex: string): number {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

export default function AddSourceModal({
  sceneName,
  onClose,
}: {
  sceneName: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<SourceTab>("camera");
  const [error, setError] = useState<string | null>(null);
  const {
    inputKinds,
    loadKinds,
    createCameraSource,
    applyDevice,
    createSimpleSource,
    removeSource,
  } = useSourceCreationStore();
  const loadForScene = useCameraStore((s) => s.loadForScene);
  const [createdSceneItemId, setCreatedSceneItemId] = useState<number | null>(
    null,
  );

  useEffect(() => {
    loadKinds();
  }, []);

  // Camera tab
  const cameraKinds = inputKinds.filter(
    (k) => k.includes("dshow") || k.includes("droidcam"),
  );
  const [cameraKind, setCameraKind] = useState("");
  const [cameraName, setCameraName] = useState("");
  const [devices, setDevices] = useState<PropertyItem[] | null>(null);
  const [createdSourceName, setCreatedSourceName] = useState<string | null>(
    null,
  );
  const [rawSettings, setRawSettings] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [selectedDevice, setSelectedDevice] = useState("");
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    if (cameraKinds.length > 0 && !cameraKind) setCameraKind(cameraKinds[0]);
  }, [inputKinds]);

  // Image / Browser / Color tab state
  const [imageName, setImageName] = useState("");
  const [imagePath, setImagePath] = useState("");
  const [browserName, setBrowserName] = useState("");
  const [browserURL, setBrowserURL] = useState("");
  const [colorName, setColorName] = useState("");
  const [colorHex, setColorHex] = useState("#ff0000");

  const { setTicker, setLogo, uploadLogo } = useOverlayStore();

  const finish = async () => {
    await loadForScene(sceneName);
    onClose();
  };

  const handleDetectDevices = async () => {
    if (!cameraName.trim() || !cameraKind) return;
    setError(null);
    setDetecting(true);
    try {
      const { items, sceneItemId } = await createCameraSource(
        sceneName,
        cameraName.trim(),
        cameraKind,
      );
      setCreatedSourceName(cameraName.trim());
      setCreatedSceneItemId(sceneItemId);
      setDevices(items);
      if (items.length > 0) setSelectedDevice(items[0].itemValue);

      const { inputSettings } = await window.beaconcast.obs.getInputSettings(
        cameraName.trim(),
      );
      setRawSettings(inputSettings);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create camera source",
      );
    } finally {
      setDetecting(false);
    }
  };

  const handleApplyDevice = async () => {
    if (!createdSourceName || !createdSceneItemId || !selectedDevice) return;
    try {
      await applyDevice(
        sceneName,
        createdSourceName,
        createdSceneItemId,
        selectedDevice,
      );
      await finish();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to apply device");
    }
  };

  const handleCancelCamera = async () => {
    if (createdSourceName) {
      try {
        await removeSource(createdSourceName);
      } catch {
        /* ignore */
      }
    }
    onClose();
  };

  const resolveKind = (substring: string, fallback: string) =>
    inputKinds.find((k) => k.startsWith(substring)) || fallback;

  const handleAddImage = async () => {
    if (!imageName.trim() || !imagePath) return;
    setError(null);
    try {
      await createSimpleSource(
        sceneName,
        imageName.trim(),
        resolveKind("image_source", "image_source"),
        {
          file: imagePath,
        },
      );
      await finish();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add image");
    }
  };

  const handleAddBrowser = async () => {
    if (!browserName.trim() || !browserURL.trim()) return;
    setError(null);
    try {
      await createSimpleSource(
        sceneName,
        browserName.trim(),
        resolveKind("browser_source", "browser_source"),
        {
          url: browserURL.trim(),
          width: 1920,
          height: 1080,
        },
      );
      await finish();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add browser source",
      );
    }
  };

  const handleAddColor = async () => {
    if (!colorName.trim()) return;
    setError(null);
    try {
      await createSimpleSource(
        sceneName,
        colorName.trim(),
        resolveKind("color_source", "color_source_v3"),
        {
          color: hexToOBSColor(colorHex),
          width: 1920,
          height: 1080,
        },
      );
      await finish();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add color source",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-105 rounded-lg border border-neutral-800 bg-neutral-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-200">
            Add Source to "{sceneName}"
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-200"
          >
            ✕
          </button>
        </div>

        <div className="mb-4 flex gap-1 rounded-md bg-neutral-800 p-1 text-xs">
          {(["camera", "image", "browser", "color"] as SourceTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded py-1.5 capitalize transition ${
                tab === t
                  ? "bg-neutral-100 text-neutral-900"
                  : "text-neutral-400 hover:text-neutral-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {error && <p className="mb-3 text-xs text-red-400">{error}</p>}

        {tab === "camera" && (
          <div>
            {!devices ? (
              <>
                <label className="mb-1 block text-xs text-neutral-500">
                  Camera type
                </label>
                <select
                  className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
                  value={cameraKind}
                  onChange={(e) => setCameraKind(e.target.value)}
                >
                  {cameraKinds.map((k) => (
                    <option key={k} value={k}>
                      {k.includes("droidcam")
                        ? "DroidCam (phone)"
                        : "USB / Built-in Webcam"}
                    </option>
                  ))}
                </select>

                <label className="mb-1 block text-xs text-neutral-500">
                  Camera name
                </label>
                <input
                  className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
                  placeholder="e.g. Podium Cam"
                  value={cameraName}
                  onChange={(e) => setCameraName(e.target.value)}
                  autoFocus
                />

                <div className="flex gap-2">
                  <button
                    onClick={onClose}
                    className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDetectDevices}
                    disabled={!cameraName.trim() || !cameraKind || detecting}
                    className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
                  >
                    {detecting ? "Detecting…" : "Next"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <label className="mb-1 block text-xs text-neutral-500">
                  Select device
                </label>
                {devices.length === 0 ? (
                  <div className="mb-2 rounded-md border border-amber-900 bg-amber-950/30 p-3 text-xs text-amber-300">
                    {cameraKind.includes("droidcam")
                      ? "DroidCam doesn't support device auto-detection — use the Manual connection settings below to enter your phone's IP and port from the DroidCam app."
                      : "No devices found. Confirm the camera is connected, then Cancel and try again."}
                  </div>
                ) : (
                  <select
                    className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
                    value={selectedDevice}
                    onChange={(e) => setSelectedDevice(e.target.value)}
                  >
                    {devices.map((d) => (
                      <option key={d.itemValue} value={d.itemValue}>
                        {d.itemName}
                      </option>
                    ))}
                  </select>
                )}

                {rawSettings && (
                  <div className="mb-4 rounded-md border border-neutral-800 bg-neutral-950 p-3">
                    <p className="mb-2 text-xs text-neutral-500">
                      Manual connection settings (use this if no device appeared
                      above — e.g. type your phone's IP)
                    </p>
                    {Object.entries(rawSettings).map(([key, value]) => (
                      <div key={key} className="mb-2">
                        <label className="mb-1 block text-[11px] text-neutral-600">
                          {key}
                        </label>
                        <input
                          className="w-full rounded border border-neutral-700 bg-neutral-800 px-2 py-1 text-xs text-neutral-100"
                          defaultValue={String(value)}
                          onBlur={(e) =>
                            setRawSettings((prev) =>
                              prev ? { ...prev, [key]: e.target.value } : prev,
                            )
                          }
                        />
                      </div>
                    ))}
                    <button
                      onClick={async () => {
                        if (createdSourceName && rawSettings) {
                          await window.beaconcast.obs.setInputSettings(
                            createdSourceName,
                            rawSettings,
                          );
                        }
                      }}
                      className="mt-1 w-full rounded bg-neutral-800 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-700"
                    >
                      Apply Manual Settings
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={handleCancelCamera}
                    className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApplyDevice}
                    disabled={!selectedDevice}
                    className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
                  >
                    Add Camera
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "image" && (
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Source name
            </label>
            <input
              className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="e.g. Church Logo"
              value={imageName}
              onChange={(e) => setImageName(e.target.value)}
            />
            <label className="mb-1 block text-xs text-neutral-500">
              Image file
            </label>
            <input
              type="file"
              accept="image/*"
              className="mb-4 w-full text-xs text-neutral-400"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImagePath(window.beaconcast.files.getPath(file));
              }}
            />
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                onClick={handleAddImage}
                disabled={!imageName.trim() || !imagePath}
                className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {tab === "browser" && (
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Source name
            </label>
            <input
              className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="e.g. Countdown Timer"
              value={browserName}
              onChange={(e) => setBrowserName(e.target.value)}
            />
            <label className="mb-1 block text-xs text-neutral-500">URL</label>
            <input
              className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="https://..."
              value={browserURL}
              onChange={(e) => setBrowserURL(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBrowser}
                disabled={!browserName.trim() || !browserURL.trim()}
                className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {tab === "color" && (
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Source name
            </label>
            <input
              className="mb-3 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="e.g. Black Background"
              value={colorName}
              onChange={(e) => setColorName(e.target.value)}
            />
            <label className="mb-1 block text-xs text-neutral-500">Color</label>
            <input
              type="color"
              className="mb-4 h-10 w-full rounded-md border border-neutral-700 bg-neutral-800"
              value={colorHex}
              onChange={(e) => setColorHex(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                onClick={handleAddColor}
                disabled={!colorName.trim()}
                className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {tab === "ticker" && (
          <div>
            <p className="mb-3 text-sm text-neutral-400">
              Enables the ticker — configure text/style/position afterward from
              the Graphics row.
            </p>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await setTicker({ visible: true });
                  onClose();
                }}
                className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
              >
                Enable Ticker
              </button>
            </div>
          </div>
        )}

        {tab === "logo" && (
          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Logo image
            </label>
            <input
              type="file"
              accept="image/*"
              className="mb-3 w-full text-xs text-neutral-400"
              onChange={async (e) => {
                const file = e.target.files?.[0] as
                  (File & { path?: string }) | undefined;
                if (!file?.path) return;
                const url = await uploadLogo(file.path);
                await setLogo({ visible: true, url });
                onClose();
              }}
            />
            <p className="mb-3 text-xs text-neutral-600">
              Position and size can be adjusted afterward from the Graphics row.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
