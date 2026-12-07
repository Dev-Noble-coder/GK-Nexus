import { cn } from "@/lib/utils";

/** The GK Nexus mark (an "N" stroke in lime on ink) and wordmark. */
export function Logo({ className, tone = "dark", showWord = true }: {
  className?: string;
  tone?: "dark" | "light";
  showWord?: boolean;
}) {
  return (
    <span className={cn("group/logo inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid size-9 place-items-center rounded-[11px] transition-transform duration-500 ease-spring group-hover/logo:-rotate-6",
          tone === "dark" ? "bg-ink" : "bg-lime",
        )}
      >
        <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
          <path
            d="M9 22V10l7 7 7-7v12"
            fill="none"
            stroke={tone === "dark" ? "var(--lime)" : "var(--ink)"}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="[stroke-dasharray:60] [stroke-dashoffset:0] transition-[stroke-dashoffset] duration-700 group-hover/logo:[animation:logo-draw_0.9s_ease-out]"
          />
        </svg>
      </span>
      {showWord && (
        <span
          className={cn(
            "font-heading text-[1.35rem] leading-none font-semibold tracking-[-0.04em]",
            tone === "dark" ? "text-ink" : "text-white",
          )}
        >
          GK<span className="text-fg-caption">·</span>Nexus
        </span>
      )}
      <style>{`@keyframes logo-draw{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}`}</style>
    </span>
  );
}
