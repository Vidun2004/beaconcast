import { useEffect, useState } from "react";

export default function Settings({ onClose }: { onClose: () => void }) {
  const [host, setHost] = useState("127.0.0.1");
  const [port, setPort] = useState(4455);
  const [password, setPassword] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    window.beaconcast.settings.getOBSConfig().then((config) => {
      setHost(config.host);
      setPort(config.port);
      setPassword(config.password);
    });
  }, []);

  const handleSave = async () => {
    await window.beaconcast.settings.setOBSConfig({ host, port, password });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-neutral-950 text-neutral-100">
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-800 px-6 py-3">
        <h1 className="text-lg font-semibold">Settings</h1>
        <button
          onClick={onClose}
          className="text-sm text-neutral-400 hover:text-neutral-100"
        >
          ← Back
        </button>
      </header>

      <div className="mx-auto w-full max-w-md flex-1 overflow-y-auto p-6">
        <h2 className="mb-4 text-sm uppercase tracking-wide text-neutral-500">
          OBS Connection
        </h2>

        <label className="mb-1 block text-sm text-neutral-400">Host</label>
        <input
          className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          value={host}
          onChange={(e) => setHost(e.target.value)}
        />

        <label className="mb-1 block text-sm text-neutral-400">Port</label>
        <input
          type="number"
          className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          value={port}
          onChange={(e) => setPort(Number(e.target.value))}
        />

        <label className="mb-1 block text-sm text-neutral-400">Password</label>
        <input
          type="password"
          className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleSave}
          className="w-full rounded-md bg-neutral-100 py-2 font-medium text-neutral-900 transition hover:bg-white"
        >
          {saved ? "Saved ✓" : "Save"}
        </button>
      </div>
    </div>
  );
}
