import { useState } from "react";

export default function FirstRunSetup({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    const result = await window.beaconcast.auth.createUser(
      username,
      password,
      "admin",
    );
    if (result.ok) {
      onDone();
    } else {
      setError(result.error ?? "Failed to create admin account");
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-neutral-950">
      <form
        onSubmit={handleSubmit}
        className="w-96 rounded-xl border border-neutral-800 bg-neutral-900 p-8 shadow-xl"
      >
        <h1 className="mb-1 text-center text-xl font-semibold text-neutral-100">
          Welcome to BeaconCast
        </h1>
        <p className="mb-6 text-center text-sm text-neutral-500">
          Create the first admin account
        </p>

        <label className="mb-1 block text-sm text-neutral-400">
          Admin username
        </label>
        <input
          className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />

        <label className="mb-1 block text-sm text-neutral-400">Password</label>
        <input
          type="password"
          className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <label className="mb-1 block text-sm text-neutral-400">
          Confirm password
        </label>
        <input
          type="password"
          className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        {error && <p className="mb-3 text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-md bg-neutral-100 py-2 font-medium text-neutral-900 transition hover:bg-white"
        >
          Create account
        </button>
      </form>
    </div>
  );
}
