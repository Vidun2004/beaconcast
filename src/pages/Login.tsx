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
    <div className="flex h-screen w-screen items-center justify-center bg-neutral-950 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-80 rounded-xl border border-neutral-800 bg-neutral-900 p-8 shadow-xl shadow-black/40"
      >
        {/* Brand */}
        <div className="mb-7 flex flex-col items-center text-center">
          {/* Media Circle logo — replace src with the real logo file, e.g. /logo.png */}
          <img
            src="/media-circle-logo.png"
            alt="St. Mary Magdalene's Media Circle"
            className="mb-3 h-16 w-16 rounded-full border border-neutral-800 bg-neutral-800/40 object-contain p-1.5"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <h1 className="text-xl font-semibold leading-snug tracking-tight text-neutral-100">
            St. Mary Magdalene&rsquo;s Media Circle
          </h1>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-widest text-neutral-500">
            BeaconCast
          </p>
        </div>

        <div className="mb-4">
          <label
            htmlFor="username"
            className="mb-1 block text-sm text-neutral-400"
          >
            Username
          </label>
          <input
            id="username"
            className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none transition focus:border-red-600/60 focus:ring-1 focus:ring-red-600/30"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
        </div>

        <div className="mb-4">
          <label
            htmlFor="password"
            className="mb-1 block text-sm text-neutral-400"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none transition focus:border-red-600/60 focus:ring-1 focus:ring-red-600/30"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && (
          <p className="mb-3 flex items-center gap-1.5 text-sm text-red-400">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-md bg-neutral-100 py-2 font-medium text-neutral-900 transition hover:bg-white active:scale-[0.99]"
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
