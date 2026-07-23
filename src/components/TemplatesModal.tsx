/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import type { Template } from "../types/beaconcast";
import { useOBSStore } from "../stores/obsStore";

export default function TemplatesModal({ onClose }: { onClose: () => void }) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [saveName, setSaveName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refreshScenes = useOBSStore((s) => s.refreshScenes);

  const load = async () => {
    setTemplates(await window.beaconcast.templates.list());
  };

  const handleLoadClear = async (id: string) => {
    if (
      !window.confirm(
        "This will DELETE all current scenes and sources, then load the template. This cannot be undone. Continue?",
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await window.beaconcast.templates.loadClearExisting(id);
      await refreshScenes();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load template");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async () => {
    if (!saveName.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await window.beaconcast.templates.save(saveName.trim());
      setSaveName("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save template");
    } finally {
      setBusy(false);
    }
  };

  const handleLoad = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      await window.beaconcast.templates.load(id);
      await refreshScenes();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load template");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    await window.beaconcast.templates.delete(id);
    await load();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="max-h-[80vh] w-105 overflow-y-auto rounded-lg border border-neutral-800 bg-neutral-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-200">Templates</h2>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-200"
          >
            ✕
          </button>
        </div>

        {error && <p className="mb-3 text-xs text-red-400">{error}</p>}

        <div className="mb-5 rounded-md border border-neutral-800 bg-neutral-950 p-3">
          <p className="mb-2 text-xs text-neutral-500">
            Save all current scenes & sources as a reusable template
          </p>
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="Template name"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
            />
            <button
              onClick={handleSave}
              disabled={!saveName.trim() || busy}
              className="rounded-md bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
            >
              Save
            </button>
          </div>
        </div>

        {templates.length === 0 ? (
          <p className="text-center text-sm text-neutral-600">
            No templates saved yet
          </p>
        ) : (
          <div className="space-y-2">
            {templates.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2"
              >
                <div>
                  <p className="text-sm text-neutral-200">{t.name}</p>
                  <p className="text-xs text-neutral-600">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleLoad(t.id)}
                      disabled={busy}
                      className="rounded bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-900 hover:bg-white disabled:opacity-40"
                    >
                      Load
                    </button>
                    <button
                      onClick={() => handleLoadClear(t.id)}
                      disabled={busy}
                      className="rounded bg-amber-700 px-3 py-1 text-xs font-medium text-white hover:bg-amber-600 disabled:opacity-40"
                    >
                      Load & Clear
                    </button>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="rounded border border-neutral-700 px-3 py-1 text-xs text-neutral-400 hover:bg-neutral-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
