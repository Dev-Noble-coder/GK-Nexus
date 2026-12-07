import { HeartIcon, PackageIcon, SignOutIcon, SquaresFourIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Reveal } from "@/components/reveal";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Img } from "@/components/ui/image";
import { formatDate, formatPrice, initials } from "@/lib/format";
import { type SessionUser, useAuthStore } from "@/stores/auth-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { myOrdersQuery } from "../api/queries";
import { OrderStatusPill, OrderTracker } from "./order-status";

export function AccountPage({ user }: { user: SessionUser }) {
  const { data: orders, isPending } = useQuery(myOrdersQuery(user.email));
  const logOut = useAuthStore((s) => s.logOut);
  const saved = useWishlistStore((s) => s.ids.length);
  const navigate = useNavigate();
  const spent = (orders ?? []).filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-10 px-4 pt-6 sm:px-6">
      <div className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-ink p-7 text-white sm:flex-row sm:items-center sm:p-10">
        <div aria-hidden className="absolute -top-24 -right-24 size-72 rounded-full bg-violet/40 blur-3xl" />
        <motion.span
          initial={{ scale: 0.6, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 15 }}
          className="relative grid size-20 shrink-0 place-items-center rounded-3xl bg-lime font-heading text-3xl font-semibold text-ink"
        >
          {initials(user.name)}
        </motion.span>
        <div className="relative flex-1">
          <p className="type-label text-white/50">Welcome back</p>
          <h1 className="type-h2 text-white">{user.name}</h1>
          <p className="type-body-sm text-white/60">{user.email}</p>
        </div>
        <div className="relative flex flex-wrap gap-2">
          {user.role === "admin" && (
            <Link to="/admin" className={buttonClass({ variant: "accent", size: "sm" })}>
              <SquaresFourIcon /> Admin
            </Link>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="text-white/70 hover:bg-white/10 hover:text-white"
            onClick={() => {
              logOut();
              void navigate({ to: "/" });
            }}
          >
            <SignOutIcon /> Sign out
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        {[
          { label: "Orders", value: orders?.length ?? "–" },
          { label: "Total spent", value: orders ? formatPrice(spent) : "–" },
          { label: "Saved items", value: saved },
        ].map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.06} className="rounded-3xl bg-card p-5 shadow-card">
            <dt className="type-caption text-fg-caption">{stat.label}</dt>
            <dd className="mt-1 truncate type-stat text-fg-heading">{stat.value}</dd>
          </Reveal>
        ))}
      </dl>

      <section className="flex flex-col gap-5">
        <h2 className="type-h3">Your orders</h2>
        {isPending ? (
          Array.from({ length: 2 }, (_, i) => <div key={i} className="skeleton h-48 rounded-3xl" />)
        ) : !orders?.length ? (
          <div className="rounded-3xl bg-card shadow-card">
            <EmptyState
              icon={<PackageIcon />}
              title="No orders yet"
              description="When you place an order, you can track it right here."
              action={
                <Link to="/shop" className={buttonClass()}>
                  Start shopping
                </Link>
              }
            />
          </div>
        ) : (
          orders.map((order, i) => (
            <Reveal key={order.id} delay={Math.min(i, 4) * 0.05}>
              <article className="flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-card sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="type-h4">{order.number}</p>
                    <p className="type-caption text-fg-caption">
                      Placed {formatDate(order.createdAt)} · {order.items.length} item{order.items.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderStatusPill status={order.status} />
                    <span className="type-price">{formatPrice(order.total)}</span>
                  </div>
                </div>
                <OrderTracker status={order.status} />
                <div className="no-scrollbar flex gap-3 overflow-x-auto">
                  {order.items.map((item) => (
                    <div key={item.productId + item.size} className="flex shrink-0 items-center gap-3 rounded-2xl bg-surface p-2 pr-4">
                      <Img src={item.image} alt="" className="size-12 rounded-xl" />
                      <div>
                        <p className="max-w-40 truncate type-body-sm-medium text-fg-heading">{item.name}</p>
                        <p className="type-caption text-fg-caption">× {item.qty}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>
          ))
        )}
      </section>

      {saved > 0 && (
        <Link to="/wishlist" className="group flex items-center justify-between rounded-3xl bg-lime p-6 sm:p-8">
          <span className="flex items-center gap-3 type-h4 text-ink">
            <HeartIcon weight="fill" className="size-6" /> You have {saved} saved item{saved > 1 ? "s" : ""}
          </span>
          <span className="type-body-sm-medium text-ink transition-transform group-hover:translate-x-1">View →</span>
        </Link>
      )}
    </div>
  );
}
