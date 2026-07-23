import { useState } from "react";
import { useSourceCreationStore } from "../stores/sourceCreationStore";
import { useCameraStore } from "../stores/cameraStore";

interface PropertyItem {
  itemName: string;
  itemValue: string;
}
const AUDIO_KIND = "wasapi_input_capture";

export default function AddAudioSourceModal({
  sceneName,
  onClose,
}: {
  sceneName: string;
  onClose: () => void;
}) {
  const { createCameraSource, removeSource } = useSourceCreationStore();
  const loadForScene = useCameraStore((s) => s.loadForScene);

  const [name, setName] = useState("");
  const [devices, setDevices] = useState<PropertyItem[] | null>(null);
  const [createdName, setCreatedName] = useState<string | null>(null);
  const [createdItemId, setCreatedItemId] = useState<number | null>(null);
  const [selected, setSelected] = useState("");
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDetect = async () => {
    if (!name.trim()) return;
    setDetecting(true);
    setError(null);
    try {
      const { items, sceneItemId } = await createCameraSource(
        sceneName,
        name.trim(),
        AUDIO_KIND,
      );
      setCreatedName(name.trim());
      setCreatedItemId(sceneItemId);
      // wasapi devices use property key "device_id", not "video_device_id" — the store's
      // createCameraSource queries video_device_id, so re-query with the correct key here:
      const realItems = await window.beaconcast.obs.getPropertyItems(
        name.trim(),
        "device_id",
      );
      setDevices(realItems.length > 0 ? realItems : items);
      if (realItems.length > 0) setSelected(realItems[0].itemValue);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create audio source",
      );
    } finally {
      setDetecting(false);
    }
  };

  const handleApply = async () => {
    if (!createdName || !createdItemId || !selected) return;
    try {
      await window.beaconcast.obs.setInputSettings(createdName, {
        device_id: selected,
      });
      await loadForScene(sceneName);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to apply device");
    }
  };

  const handleCancel = async () => {
    if (createdName) {
      try {
        await removeSource(createdName);
      } catch {
        /* ignore */
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-96 rounded-lg border border-neutral-800 bg-neutral-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-200">
            Add Audio Device
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-200"
          >
            ✕
          </button>
        </div>

        {error && <p className="mb-3 text-xs text-red-400">{error}</p>}

        {!devices ? (
          <>
            <p className="mb-3 text-xs text-neutral-500">
              Captures a microphone input — e.g. your external camera's built-in
              mic, a USB mic, or Iriun's audio channel.
            </p>
            <label className="mb-1 block text-xs text-neutral-500">Name</label>
            <input
              className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="e.g. Podium Mic"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
                onClick={handleDetect}
                disabled={!name.trim() || detecting}
                className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
              >
                {detecting ? "Detecting…" : "Next"}
              </button>
            </div>
          </>
        ) : (
          <>
            <label className="mb-1 block text-xs text-neutral-500">
              Select microphone
            </label>
            {devices.length === 0 ? (
              <p className="mb-4 text-sm text-neutral-600">
                No microphones detected.
              </p>
            ) : (
              <select
                className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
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
                onClick={handleCancel}
                className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={!selected}
                className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
