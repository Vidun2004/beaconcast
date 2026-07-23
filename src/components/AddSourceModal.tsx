/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useSourceCreationStore } from "../stores/sourceCreationStore";
import { useCameraStore } from "../stores/cameraStore";

type SourceTab = "camera" | "image" | "browser" | "color";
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

  // Camera tab — generic video capture device (works for USB webcams AND
  // virtual-camera apps like Iriun, EpocCam, etc. — they all register as
  // standard DirectShow devices on Windows)
  const captureDeviceKinds = inputKinds.filter((k) => k.includes("dshow"));
  const [cameraKind, setCameraKind] = useState("");
  const [cameraName, setCameraName] = useState("");
  const [devices, setDevices] = useState<PropertyItem[] | null>(null);
  const [createdSourceName, setCreatedSourceName] = useState<string | null>(
    null,
  );
  const [selectedDevice, setSelectedDevice] = useState("");
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    if (captureDeviceKinds.length > 0 && !cameraKind) {
      setCameraKind(captureDeviceKinds[0]);
    }
  }, [inputKinds]);

  // Image / Browser / Color tab state
  const [imageName, setImageName] = useState("");
  const [imagePath, setImagePath] = useState("");
  const [browserName, setBrowserName] = useState("");
  const [browserURL, setBrowserURL] = useState("");
  const [colorName, setColorName] = useState("");
  const [colorHex, setColorHex] = useState("#ff0000");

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
                  Video capture device
                </label>
                {captureDeviceKinds.length === 0 ? (
                  <p className="mb-3 text-sm text-neutral-600">
                    No video capture devices detected. Install Iriun Webcam (or
                    connect a USB camera) and reopen this dialog.
                  </p>
                ) : (
                  <p className="mb-3 text-xs text-neutral-600">
                    Works with USB webcams and virtual camera apps like Iriun,
                    EpocCam, etc. — they'll appear as a device once installed
                    and running.
                  </p>
                )}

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
                  <div className="mb-4 rounded-md border border-amber-900 bg-amber-950/30 p-3 text-xs text-amber-300">
                    No devices detected. Make sure your camera app (e.g. Iriun)
                    is running and connected, then Cancel and try again.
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
      </div>
    </div>
  );
}
