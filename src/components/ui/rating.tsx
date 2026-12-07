import { StarIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export function Rating({ value, reviews, className }: { value: number; reviews?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 type-caption text-fg-body", className)}>
      <StarIcon weight="fill" className="size-3.5 text-warning-500" />
      <span className="text-fg-heading">{value > 0 ? value.toFixed(1) : "New"}</span>
      {reviews !== undefined && reviews > 0 && (
        <span className="text-fg-caption">({reviews.toLocaleString()})</span>
      )}
    </span>
  );
}
