import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex flex-col items-center gap-4 px-6 py-16 text-center", className)}
    >
      <motion.span
        initial={{ scale: 0.6, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.05 }}
        className="grid size-16 place-items-center rounded-2xl bg-lime text-ink [&_svg]:size-7"
      >
        {icon}
      </motion.span>
      <div className="flex max-w-sm flex-col gap-1.5">
        <h3 className="type-h4">{title}</h3>
        {description && <p className="type-body-sm text-fg-caption">{description}</p>}
      </div>
      {action}
    </motion.div>
  );
}
