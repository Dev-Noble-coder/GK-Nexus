import {
  ArrowRightIcon,
  CurrencyNgnIcon,
  PackageIcon,
  ReceiptIcon,
  ShoppingCartIcon,
  UsersThreeIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DataTable } from "@/components/dashboard/data-table";
import { PageHeader, Panel } from "@/components/dashboard/dashboard-shell";
import { CountUp, StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { buttonClass } from "@/components/ui/button";
import { Img } from "@/components/ui/image";
import { Segmented } from "@/components/ui/segmented";
import { productsQuery } from "@/features/catalog/api/queries";
import { ordersQuery } from "@/features/orders/api/queries";
import { orderStatuses } from "@/features/orders/api/schemas";
import { OrderStatusPill, statusMeta } from "@/features/orders/components/order-status";
import { formatCompactPrice, formatPrice, initials, timeAgo } from "@/lib/format";
import { dailySeries, periodStats, statusBreakdown } from "../lib/analytics";

type Period = "7" | "30" | "60";

const statusColors = {
  pending: "var(--warning-500)",
  processing: "var(--info-500)",
  shipped: "var(--violet)",
  delivered: "var(--success-500)",
  cancelled: "var(--error-500)",
} as const;

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; payload: { orders: number } }[]; label?: string }) {
  if (!active || !payload?.[0]) return null;
  return (
    <div className="rounded-2xl bg-ink px-4 py-3 shadow-float">
      <p className="type-caption text-white/60">{label}</p>
      <p className="type-price text-white">{formatPrice(payload[0].value)}</p>
      <p className="type-caption text-lime">{payload[0].payload.orders} orders</p>
    </div>
  );
}

export function AdminOverview() {
  const [period, setPeriod] = useState<Period>("30");
  const navigate = useNavigate();
  const { data: orders, isPending } = useQuery(ordersQuery());
  const { data: products } = useQuery(productsQuery());
  const days = Number(period);
  const stats = periodStats(orders ?? [], days);
  const series = dailySeries(orders ?? [], days);
  const breakdown = statusBreakdown(orders ?? []);
  const pie = orderStatuses.map((s) => ({ name: statusMeta[s].label, value: breakdown[s], status: s }));
  const totalOrders = orders?.length ?? 0;
  const top = (products ?? []).toSorted((a, b) => b.sold - a.sold).slice(0, 5);
  const maxSold = top[0]?.sold ?? 1;
  const lowStock = (products ?? []).filter((p) => p.stock < 10 && p.status === "active").toSorted((a, b) => a.stock - b.stock);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Overview"
        description="Sales, orders and stock at a glance."
        actions={
          <Segmented
            size="sm"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
              { value: "60", label: "60 days" },
            ]}
          />
        }
      />

      <StatGrid>
        <StatCard
          icon={<CurrencyNgnIcon />}
          label="Revenue"
          value={isPending ? <span className="skeleton inline-block h-8 w-32" /> : <CountUp key={period} value={stats.revenue} format={formatCompactPrice} />}
          trend={stats.revenueChange}
          note={`vs previous ${days} days`}
        />
        <StatCard
          icon={<ReceiptIcon />}
          label="Orders"
          value={<CountUp key={period} value={stats.orders} format={(n) => n.toString()} />}
          trend={stats.ordersChange}
          note={`vs previous ${days} days`}
        />
        <StatCard
          icon={<ShoppingCartIcon />}
          label="Avg. order value"
          value={<CountUp key={period} value={stats.aov} format={formatCompactPrice} />}
          trend={stats.aovChange}
          note="per order"
        />
        <StatCard
          icon={<UsersThreeIcon />}
          label="Customers"
          value={<CountUp key={period} value={stats.customers} format={(n) => n.toString()} />}
          trend={stats.customersChange}
          note="who ordered"
        />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Panel
          title="Revenue"
          action={<span className="type-caption text-fg-caption">Last {days} days</span>}
        >
          <div className="h-72">
            {isPending ? (
              <div className="skeleton size-full rounded-2xl" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6d5df5" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#6d5df5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-caption)" }} minTickGap={24} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--fg-caption)" }} tickFormatter={formatCompactPrice} width={56} />
                  <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--ink)", strokeDasharray: "4 4" }} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#6d5df5"
                    strokeWidth={2.5}
                    fill="url(#rev)"
                    animationDuration={900}
                    activeDot={{ r: 5, fill: "#c8f25c", stroke: "#16151d", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>

        <Panel title="Orders by status">
          <div className="relative h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pie} dataKey="value" innerRadius={56} outerRadius={80} paddingAngle={3} cornerRadius={6} stroke="none" animationDuration={900}>
                  {pie.map((slice) => (
                    <Cell key={slice.status} fill={statusColors[slice.status]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="type-stat">{totalOrders}</p>
                <p className="type-caption text-fg-caption">orders</p>
              </div>
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {pie.map((slice) => (
              <li key={slice.status}>
                <Link
                  to="/admin/orders"
                  search={{ status: slice.status }}
                  className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 type-body-sm transition-colors hover:bg-surface"
                >
                  <span className="size-2.5 rounded-full" style={{ background: statusColors[slice.status] }} />
                  <span className="flex-1 text-fg-body">{slice.name}</span>
                  <span className="type-body-sm-medium text-fg-heading tabular-nums">{slice.value}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <Panel
          title="Recent orders"
          action={
            <Link to="/admin/orders" className={buttonClass({ variant: "ghost", size: "sm", className: "group" })}>
              View all <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          }
        >
          <DataTable
            loading={isPending}
            rows={(orders ?? []).slice(0, 6)}
            rowKey={(o) => o.id}
            onRowClick={(o) => void navigate({ to: "/admin/orders", search: { open: o.id } })}
            mobile={(o) => (
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-soft type-caption text-violet">
                  {initials(o.customer.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate type-body-sm-medium text-fg-heading">{o.customer.name}</p>
                  <p className="type-caption text-fg-caption">
                    {o.number} · {timeAgo(o.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="type-price">{formatPrice(o.total)}</span>
                  <OrderStatusPill status={o.status} />
                </div>
              </div>
            )}
            columns={[
              { key: "number", header: "Order", cell: (o) => <span className="type-body-sm-medium whitespace-nowrap text-fg-heading">{o.number}</span> },
              {
                key: "customer",
                header: "Customer",
                cell: (o) => (
                  <span className="flex items-center gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-violet-soft type-caption text-violet">
                      {initials(o.customer.name)}
                    </span>
                    <span className="truncate">{o.customer.name}</span>
                  </span>
                ),
              },
              { key: "date", header: "Placed", cell: (o) => timeAgo(o.createdAt) },
              { key: "status", header: "Status", cell: (o) => <OrderStatusPill status={o.status} /> },
              { key: "total", header: "Total", className: "text-right", cell: (o) => <span className="type-price">{formatPrice(o.total)}</span> },
            ]}
          />
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="Top products">
            <ul className="flex flex-col gap-4">
              {top.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <Img src={p.image} alt="" className="size-11 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <p className="truncate type-body-sm-medium text-fg-heading">{p.name}</p>
                      <span className="type-caption text-fg-caption tabular-nums">{p.sold.toLocaleString()} sold</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <motion.div
                        className="h-full rounded-full bg-ink"
                        initial={{ width: 0 }}
                        animate={{ width: `${(p.sold / maxSold) * 100}%` }}
                        transition={{ duration: 1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            title={
              <span className="flex items-center gap-2">
                <WarningIcon className="size-5 text-warning-500" /> Low stock
              </span>
            }
            action={<span className="type-caption text-fg-caption">{lowStock.length} items</span>}
          >
            {lowStock.length === 0 ? (
              <p className="flex items-center gap-2 type-body-sm text-fg-caption">
                <PackageIcon className="size-5" /> Everything is well stocked.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {lowStock.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link
                      to="/admin/products"
                      search={{ edit: p.id }}
                      className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-surface"
                    >
                      <span className="truncate type-body-sm text-fg-heading">{p.name}</span>
                      <span
                        className={
                          p.stock === 0
                            ? "rounded-full bg-error-100 px-2 py-0.5 type-caption text-error-700"
                            : "rounded-full bg-warning-100 px-2 py-0.5 type-caption text-warning-700"
                        }
                      >
                        {p.stock === 0 ? "Out" : `${p.stock} left`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
