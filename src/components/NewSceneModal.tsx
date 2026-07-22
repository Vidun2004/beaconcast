import { useState } from "react";
import { useOBSStore } from "../stores/obsStore";

export default function NewSceneModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const createScene = useOBSStore((s) => s.createScene);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createScene(name.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <form
        onSubmit={handleSubmit}
        className="w-96 rounded-lg border border-neutral-800 bg-neutral-900 p-5 shadow-2xl"
      >
        <h2 className="mb-3 text-sm font-semibold text-neutral-200">
          New Scene
        </h2>
        <input
          className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          placeholder="Scene name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-md border border-neutral-700 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
