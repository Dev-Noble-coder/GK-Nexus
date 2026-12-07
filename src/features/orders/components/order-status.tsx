import { motion } from "motion/react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "../api/schemas";

export const statusMeta: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Pending", tone: "warning" },
  processing: { label: "Processing", tone: "info" },
  shipped: { label: "Shipped", tone: "violet" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "error" },
};

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={statusMeta[status].tone} dot>
      {statusMeta[status].label}
    </Badge>
  );
}

const steps: OrderStatus[] = ["pending", "processing", "shipped", "delivered"];

/** Placed → Processing → Shipped → Delivered, with the bar filling up to the current step. */
export function OrderTracker({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return <p className="rounded-2xl bg-error-100 px-4 py-3 type-body-sm text-error-700">This order was cancelled and refunded.</p>;
  }
  const current = steps.indexOf(status);
  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-1.5 overflow-hidden rounded-full bg-surface-2">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-ink"
          initial={{ width: 0 }}
          whileInView={{ width: `${(current / (steps.length - 1)) * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <ol className="grid grid-cols-4 gap-2">
        {steps.map((step, i) => (
          <li
            key={step}
            className={cn(
              "type-caption",
              i <= current ? "text-fg-heading" : "text-fg-caption",
              i === 0 ? "text-left" : i === steps.length - 1 ? "text-right" : "text-center",
            )}
          >
            {step === "pending" ? "Placed" : statusMeta[step].label}
          </li>
        ))}
      </ol>
    </div>
  );
}
