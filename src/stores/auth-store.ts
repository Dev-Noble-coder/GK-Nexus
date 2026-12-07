import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "customer" | "admin";
export type SessionUser = { name: string; email: string; role: Role };

type AuthState = {
  user: SessionUser | null;
  logIn: (user: SessionUser) => void;
  logOut: () => void;
};

/** The signed-in person (demo auth: kept in localStorage, no password checks). */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      logIn: (user) => set({ user }),
      logOut: () => set({ user: null }),
    }),
    { name: "gk-nexus-auth" },
  ),
);
