import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function Switch({
  checked,
  onCheckedChange,
  label,
  className,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-300",
        checked ? "justify-end bg-ink" : "justify-start bg-divider",
        className,
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 600, damping: 32 }}
        className={cn("size-5 rounded-full shadow-sm", checked ? "bg-lime" : "bg-white")}
      />
    </button>
  );
}
