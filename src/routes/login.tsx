import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { LoginPage } from "@/features/auth/components/login-page";

export const Route = createFileRoute("/login")({
  validateSearch: (search) => z.object({
      redirect: z.string().startsWith("/").optional().catch(undefined),
      mode: z.enum(["signin", "signup"]).optional().catch(undefined),
    }).parse(search),
  component: LoginRoute,
});

function LoginRoute() {
  const { redirect, mode } = Route.useSearch();
  return <LoginPage key={mode} redirect={redirect} initialMode={mode} />;
}
