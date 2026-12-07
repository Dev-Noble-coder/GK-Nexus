import { CheckIcon, MapPinIcon, PhoneIcon, ReceiptIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, SearchField } from "@/components/dashboard/data-table";
import { PageHeader, Panel } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Img } from "@/components/ui/image";
import { Sheet } from "@/components/ui/overlay";
import { Segmented } from "@/components/ui/segmented";
import { useSetOrderStatus } from "@/features/orders/api/mutations";
import { ordersQuery } from "@/features/orders/api/queries";
import { type Order, type OrderStatus, orderStatuses } from "@/features/orders/api/schemas";
import { OrderStatusPill, OrderTracker, statusMeta } from "@/features/orders/components/order-status";
import { formatDateTime, formatPrice, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const paymentLabel = { card: "Card", transfer: "Bank transfer", delivery: "Pay on delivery" } as const;

/** What an order can move to next. */
const nextSteps: Record<OrderStatus, OrderStatus[]> = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function OrderSheet({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const setStatus = useSetOrderStatus();
  return (
    <Sheet
      open={!!order}
      onClose={onClose}
      className="max-w-lg"
      title={order?.number}
      description={order ? `Placed ${formatDateTime(order.createdAt)}` : undefined}
      footer={
        order &&
        nextSteps[order.status].length > 0 && (
          <div className="flex gap-3">
            {nextSteps[order.status].map((next) => (
              <Button
                key={next}
                className="flex-1"
                variant={next === "cancelled" ? "outline" : "primary"}
                loading={setStatus.isPending && setStatus.variables?.status === next}
                onClick={() =>
                  setStatus.mutate(
                    { id: order.id, status: next },
                    { onSuccess: () => toast.success(`Order marked ${statusMeta[next].label.toLowerCase()}`, { description: order.number }) },
                  )
                }
              >
                {next === "cancelled" ? "Cancel order" : <><CheckIcon weight="bold" /> Mark {statusMeta[next].label.toLowerCase()}</>}
              </Button>
            ))}
          </div>
        )
      }
    >
      {order && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <OrderStatusPill status={order.status} />
            <span className="type-caption text-fg-caption">{paymentLabel[order.payment]}</span>
          </div>
          <OrderTracker status={order.status} />

          <div className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-violet-soft type-caption text-violet">
                {initials(order.customer.name)}
              </span>
              <div>
                <p className="type-body-sm-medium text-fg-heading">{order.customer.name}</p>
                <p className="type-caption text-fg-caption">{order.customer.email}</p>
              </div>
            </div>
            <p className="flex items-start gap-2 type-body-sm text-fg-body">
              <MapPinIcon className="mt-0.5 size-4 shrink-0" />
              {order.address.street}, {order.address.city}, {order.address.state}
            </p>
            <p className="flex items-center gap-2 type-body-sm text-fg-body">
              <PhoneIcon className="size-4 shrink-0" /> {order.address.phone}
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {order.items.map((item, i) => (
              <motion.li
                key={item.productId + i}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="flex items-center gap-3"
              >
                <Img src={item.image} alt="" className="size-14 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate type-body-sm-medium text-fg-heading">{item.name}</p>
                  <p className="type-caption text-fg-caption">
                    {[item.color, item.size].filter(Boolean).join(" · ")} · Qty {item.qty}
                  </p>
                </div>
                <span className="type-price">{formatPrice(item.price * item.qty)}</span>
              </motion.li>
            ))}
          </ul>

          <dl className="flex flex-col gap-2 border-t border-line pt-4 type-body-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="text-fg-heading">{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd className="text-fg-heading">{order.shipping ? formatPrice(order.shipping) : "Free"}</dd>
            </div>
            <div className="flex justify-between pt-2">
              <dt className="type-body-sm-medium text-fg-heading">Total</dt>
              <dd className="type-h4">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </div>
      )}
    </Sheet>
  );
}

export function AdminOrders({ status, open }: { status?: OrderStatus; open?: string }) {
  const { data: orders, isPending } = useQuery(ordersQuery());
  const navigate = useNavigate({ from: "/admin/orders" });
  const [query, setQuery] = useState("");
  const all = orders ?? [];
  const q = query.toLowerCase();
  const rows = all.filter(
    (o) =>
      (!status || o.status === status) &&
      (!q || `${o.number} ${o.customer.name} ${o.customer.email}`.toLowerCase().includes(q)),
  );
  const selected = open ? (all.find((o) => o.id === open) ?? null) : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Orders" description="Track, fulfil and update every order." />
      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            size="sm"
            className="w-full sm:w-auto"
            value={status ?? "all"}
            onChange={(v) => void navigate({ search: (prev) => ({ ...prev, status: v === "all" ? undefined : v }) })}
            options={[
              { value: "all" as const, label: "All", count: all.length },
              ...orderStatuses.map((s) => ({ value: s, label: statusMeta[s].label, count: all.filter((o) => o.status === s).length })),
            ]}
          />
          <SearchField value={query} onChange={setQuery} placeholder="Search order or customer" className="w-full sm:ml-auto sm:w-72" />
        </div>
        <DataTable
          loading={isPending}
          rows={rows}
          rowKey={(o) => o.id}
          onRowClick={(o) => void navigate({ search: (prev) => ({ ...prev, open: o.id }) })}
          mobile={(o) => (
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="type-body-sm-medium whitespace-nowrap text-fg-heading">{o.number}</p>
                  <p className="truncate type-caption text-fg-caption">
                    {o.customer.name} · {formatDateTime(o.createdAt)}
                  </p>
                </div>
                <OrderStatusPill status={o.status} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex -space-x-2">
                  {o.items.slice(0, 4).map((item, i) => (
                    <Img key={i} src={item.image} alt="" className="size-9 rounded-lg ring-2 ring-card" />
                  ))}
                </span>
                <span className={cn("type-price", o.status === "cancelled" && "text-fg-caption line-through")}>{formatPrice(o.total)}</span>
              </div>
            </div>
          )}
          empty={<EmptyState icon={<ReceiptIcon />} title="No orders here" description="Orders that match will show up in this list." />}
          columns={[
            { key: "number", header: "Order", cell: (o) => <span className="type-body-sm-medium whitespace-nowrap text-fg-heading">{o.number}</span> },
            {
              key: "customer",
              header: "Customer",
              cell: (o) => (
                <span className="flex flex-col">
                  <span className="text-fg-heading">{o.customer.name}</span>
                  <span className="type-caption text-fg-caption">{o.customer.email}</span>
                </span>
              ),
            },
            {
              key: "items",
              header: "Items",
              cell: (o) => (
                <span className="flex -space-x-2">
                  {o.items.slice(0, 3).map((item, i) => (
                    <Img key={i} src={item.image} alt="" className="size-8 rounded-lg ring-2 ring-card" />
                  ))}
                </span>
              ),
            },
            { key: "date", header: "Date", cell: (o) => formatDateTime(o.createdAt) },
            { key: "payment", header: "Payment", cell: (o) => paymentLabel[o.payment] },
            { key: "status", header: "Status", cell: (o) => <OrderStatusPill status={o.status} /> },
            {
              key: "total",
              header: "Total",
              className: "text-right",
              cell: (o) => <span className={cn("type-price", o.status === "cancelled" && "text-fg-caption line-through")}>{formatPrice(o.total)}</span>,
            },
          ]}
        />
      </Panel>
      <OrderSheet order={selected} onClose={() => void navigate({ search: (prev) => ({ ...prev, open: undefined }) })} />
    </div>
  );
}
