import { useState } from "react";
import { useAuthStore } from "../stores/authStore";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login, error } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(username, password);
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-neutral-950">
      <form
        onSubmit={handleSubmit}
        className="w-80 rounded-xl border border-neutral-800 bg-neutral-900 p-8 shadow-xl"
      >
        <h1 className="mb-6 text-center text-xl font-semibold text-neutral-100">
          BeaconCast
        </h1>

        <label className="mb-1 block text-sm text-neutral-400">Username</label>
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

        {error && <p className="mb-3 text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-md bg-neutral-100 py-2 font-medium text-neutral-900 transition hover:bg-white"
        >
          Sign in
        </button>

        <p className="mt-6 text-center text-xs text-neutral-600">
          Developed by Vidun Hettiarachchi
        </p>
      </form>
    </div>
  );
}
