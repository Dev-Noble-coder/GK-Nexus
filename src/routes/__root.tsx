import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Link, Outlet } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <>
      <Outlet />
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast:
              "!rounded-2xl !bg-ink !text-white !border-0 !shadow-float !font-sans !gap-3 !py-3.5 !px-4",
            description: "!text-white/60",
            actionButton: "!bg-lime !text-ink !rounded-full !font-semibold",
          },
        }}
      />
    </>
  );
}

function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="flex flex-col items-center gap-6 text-center">
        <Logo />
        <p className="font-heading text-[8rem] leading-none font-semibold tracking-[-0.06em] text-ink">
          4<span className="text-lime [-webkit-text-stroke:3px_var(--ink)]">0</span>4
        </p>
        <p className="max-w-sm type-body text-fg-caption">
          This page wandered off. Let’s get you back to something good.
        </p>
        <Link to="/" className={buttonClass()}>
          Back to the store
        </Link>
      </div>
    </main>
  );
}
