import { create } from "zustand";

interface AuthState {
  isAuthenticated: boolean;
  role: "admin" | "operator" | null;
  error: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  role: null,
  error: null,
  login: async (username, password) => {
    const result = await window.beaconcast.auth.login(username, password);
    if (result.ok) {
      set({
        isAuthenticated: true,
        role: (result.role as "admin" | "operator") ?? "operator",
        error: null,
      });
    } else {
      set({ isAuthenticated: false, error: result.error ?? "Login failed" });
    }
  },
  logout: () => set({ isAuthenticated: false, role: null, error: null }),
}));
