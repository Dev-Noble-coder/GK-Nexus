import { redirect } from "@tanstack/react-router";
import { useAuthStore } from "@/stores/auth-store";

/** For `beforeLoad`: send anyone not signed in to /login, then back here afterwards. */
export function requireUser(returnTo: string) {
  const user = useAuthStore.getState().user;
  if (!user) throw redirect({ to: "/login", search: { redirect: returnTo } });
  return { user };
}

/** For `beforeLoad`: the admin dashboard needs an admin session. */
export function requireAdmin(returnTo: string) {
  const { user } = requireUser(returnTo);
  if (user.role !== "admin") throw redirect({ to: "/login", search: { redirect: returnTo } });
  return { user };
}
