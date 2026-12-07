import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/features/admin/components/admin-layout";
import { requireAdmin } from "@/lib/auth-guards";

/** The store admin (/admin): sidebar, top bar and the current page. Admins only. */
export const Route = createFileRoute("/admin/_dashboard")({
  beforeLoad: ({ location }) => requireAdmin(location.pathname),
  component: AdminRoute,
});

function AdminRoute() {
  const { user } = Route.useRouteContext();
  return <AdminLayout user={user} />;
}
