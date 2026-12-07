import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { PageTransition } from "@/components/reveal";
import { settingsQuery } from "@/features/admin/api/queries";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { productsQuery } from "@/features/catalog/api/queries";
import { SiteFooter } from "@/features/storefront/components/site-footer";
import { SiteHeader } from "@/features/storefront/components/site-header";

/** The storefront shell: announcement bar, header, the page, footer and the cart drawer. */
export const Route = createFileRoute("/_store")({
  loader: ({ context: { queryClient } }) => {
    void queryClient.prefetchQuery(productsQuery());
    void queryClient.prefetchQuery(settingsQuery());
  },
  component: StoreLayout,
});

function StoreLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}
