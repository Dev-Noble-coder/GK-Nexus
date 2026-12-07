import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/features/orders/components/account-page";
import { requireUser } from "@/lib/auth-guards";

export const Route = createFileRoute("/_store/account")({
  beforeLoad: () => requireUser("/account"),
  component: AccountRoute,
});

function AccountRoute() {
  const { user } = Route.useRouteContext();
  return <AccountPage user={user} />;
}
