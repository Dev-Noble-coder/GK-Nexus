import { ArrowDownRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** The cards' row: two across on phones and tablets, four on wide screens. */
export function StatGrid({ className, ...props }: ComponentProps<"dl">) {
  return <dl className={cn("grid grid-cols-2 gap-3 xl:grid-cols-4", className)} {...props} />;
}

/** Counts up from 0 to `value` the first time it scrolls into view. */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (n) => format(Math.round(n)));
  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, { duration: 1.2, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, value, mv]);
  return <motion.span ref={ref}>{text}</motion.span>;
}

/**
 * A headline number: label with icon on a white frame, then the value and a trend note in an
 * inset panel (the same anatomy as DocuHealth's stat cards). Renders a dt/dd pair for a `StatGrid`.
 */
export function StatCard({
  icon,
  label,
  value,
  trend,
  note,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  /** Change vs the previous period, in percent. */
  trend?: number;
  note: ReactNode;
  className?: string;
}) {
  const up = (trend ?? 0) >= 0;
  return (
    <div className={cn("group flex min-w-0 flex-col rounded-3xl bg-card p-1.5 ring-1 ring-line transition-shadow duration-300 hover:shadow-card", className)}>
      <dt className="flex items-center gap-2 px-3 py-2.5 type-caption text-fg-caption [&_svg]:size-4 [&_svg]:shrink-0">
        <span className="grid size-7 place-items-center rounded-lg bg-surface-2 text-fg-heading transition-colors duration-300 group-hover:bg-lime">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="flex min-w-0 flex-1 flex-col gap-3 rounded-2xl bg-surface px-3.5 py-4">
        <span className="truncate type-stat text-fg-heading">{value}</span>
        <span className="flex flex-wrap items-center gap-1.5 type-caption text-fg-caption">
          {trend !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5",
                up ? "bg-success-100 text-success-700" : "bg-error-100 text-error-700",
              )}
            >
              {up ? <ArrowUpRightIcon className="size-3" weight="bold" /> : <ArrowDownRightIcon className="size-3" weight="bold" />}
              {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {note}
        </span>
      </dd>
    </div>
  );
}
