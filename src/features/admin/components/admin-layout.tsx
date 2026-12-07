import {
  BellIcon,
  ChartPieSliceIcon,
  GearSixIcon,
  ListIcon,
  PackageIcon,
  ReceiptIcon,
  SignOutIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardSidebar, type NavGroup } from "@/components/dashboard/dashboard-shell";
import { Menu, MenuItem } from "@/components/ui/menu";
import { ordersQuery } from "@/features/orders/api/queries";
import { formatPrice, initials, timeAgo } from "@/lib/format";
import { type SessionUser, useAuthStore } from "@/stores/auth-store";

function TopBar({ user, onMenu }: { user: SessionUser; onMenu: () => void }) {
  const { data: orders } = useQuery(ordersQuery());
  const pending = (orders ?? []).filter((o) => o.status === "pending");
  const navigate = useNavigate();
  const logOut = useAuthStore((s) => s.logOut);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-3 border-b border-line bg-surface/80 px-4 backdrop-blur-xl sm:px-8">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-surface-2 lg:hidden"
      >
        <ListIcon className="size-6" />
      </button>
      <div className="min-w-0">
        <p className="truncate type-body-sm-medium text-fg-heading">
          {greeting}, {user.name.split(" ")[0]} 👋
        </p>
        <p className="hidden type-caption text-fg-caption sm:block">Here’s what’s happening with your store today.</p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Menu
          trigger={({ toggle, open }) => (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-label={`Notifications, ${pending.length} new orders`}
              className="relative grid size-10 place-items-center rounded-full bg-card ring-1 ring-line transition hover:ring-divider"
            >
              <BellIcon className="size-5" />
              {pending.length > 0 && (
                <span className="absolute top-2 right-2.5 flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-error-500 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-error-500" />
                </span>
              )}
            </button>
          )}
          className="w-80"
        >
          {(close) => (
            <div className="flex flex-col">
              <p className="px-3 pt-2 pb-2 type-body-sm-medium text-fg-heading">New orders</p>
              {pending.length === 0 && <p className="px-3 pb-3 type-caption text-fg-caption">You’re all caught up.</p>}
              {pending.slice(0, 5).map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    close();
                    void navigate({ to: "/admin/orders", search: { status: "pending" } });
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-2"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-warning-100 text-warning-700">
                    <ReceiptIcon className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate type-body-sm-medium text-fg-heading">
                      {order.customer.name} · {formatPrice(order.total)}
                    </span>
                    <span className="block type-caption text-fg-caption">
                      {order.number} · {timeAgo(order.createdAt)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Menu>
        <span className="mx-1 h-6 w-px bg-divider" />
        <Menu
          trigger={({ toggle, open }) => (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-label="Account menu"
              className="flex items-center gap-2.5 rounded-full p-1 pr-3 transition hover:bg-surface-2"
            >
              <span className="relative grid size-9 place-items-center rounded-full bg-ink type-caption text-lime">
                {initials(user.name)}
                <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-success-500 ring-2 ring-surface" />
              </span>
              <span className="hidden text-left sm:block">
                <span className="block type-body-sm-medium text-fg-heading">{user.name}</span>
                <span className="block type-caption text-fg-caption">Store admin</span>
              </span>
            </button>
          )}
        >
          {(close) => (
            <>
              <div className="px-3 pt-2 pb-3">
                <p className="type-body-sm-medium text-fg-heading">{user.name}</p>
                <p className="truncate type-caption text-fg-caption">{user.email}</p>
              </div>
              <MenuItem icon={<GearSixIcon />} onClick={() => { close(); void navigate({ to: "/admin/settings" }); }}>
                Settings
              </MenuItem>
              <MenuItem
                tone="danger"
                icon={<SignOutIcon />}
                onClick={() => {
                  close();
                  logOut();
                  toast("Signed out");
                  void navigate({ to: "/login" });
                }}
              >
                Log out
              </MenuItem>
            </>
          )}
        </Menu>
      </div>
    </header>
  );
}

/** The admin dashboard shell: sidebar, top bar and the current page with a soft transition. */
export function AdminLayout({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const logOut = useAuthStore((s) => s.logOut);
  const { data: orders } = useQuery(ordersQuery());
  const pendingCount = (orders ?? []).filter((o) => o.status === "pending").length;

  const groups: NavGroup[] = [
    {
      label: "Main",
      items: [
        { to: "/admin", label: "Overview", icon: ChartPieSliceIcon },
        { to: "/admin/orders", label: "Orders", icon: ReceiptIcon, badge: pendingCount },
        { to: "/admin/products", label: "Products", icon: PackageIcon },
        { to: "/admin/customers", label: "Customers", icon: UsersThreeIcon },
      ],
    },
    { label: "Store", items: [{ to: "/admin/settings", label: "Settings", icon: GearSixIcon }] },
  ];

  return (
    <div className="flex min-h-dvh bg-surface">
      <DashboardSidebar
        home="/admin"
        groups={groups}
        open={open}
        onClose={() => setOpen(false)}
        onLogOut={() => {
          logOut();
          void navigate({ to: "/login" });
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar user={user} onMenu={() => setOpen(true)} />
        <main className="flex-1 p-4 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
