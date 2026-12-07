import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

/** − 2 + with the number rolling up or down as it changes. */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const button =
    "grid place-items-center rounded-full text-fg-heading transition hover:bg-card active:scale-90 disabled:pointer-events-none disabled:opacity-40";
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full bg-surface-2 p-1",
        size === "sm" ? "h-9" : "h-12",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        className={cn(button, size === "sm" ? "size-7" : "size-10")}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
      >
        <MinusIcon className="size-3.5" weight="bold" />
      </button>
      <span
        className={cn(
          "relative grid overflow-hidden text-center type-body-sm-medium tabular-nums text-fg-heading",
          size === "sm" ? "w-7" : "w-9",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={cn(button, size === "sm" ? "size-7" : "size-10")}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
      >
        <PlusIcon className="size-3.5" weight="bold" />
      </button>
    </div>
  );
}
