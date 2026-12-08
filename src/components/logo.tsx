import logoDarkUrl from "@/assets/logos/gk-nexus-logo-dark.png";
import logoLightUrl from "@/assets/logos/gk-nexus-logo-light.png";
import markDarkUrl from "@/assets/logos/gk-nexus-mark-dark.png";
import markLightUrl from "@/assets/logos/gk-nexus-mark-light.png";
import { cn } from "@/lib/utils";

const files = {
  dark: { full: logoDarkUrl, mark: markDarkUrl },
  light: { full: logoLightUrl, mark: markLightUrl },
};

/**
 * The GK Nexus Innovate Hub logo. `tone="dark"` (black) is for light backgrounds, `"light"`
 * (white) for dark ones. `variant="mark"` shows only the GK symbol. Size it with a height class.
 */
export function Logo({
  className,
  tone = "dark",
  variant = "full",
}: {
  className?: string;
  tone?: "dark" | "light";
  variant?: "full" | "mark";
}) {
  return (
    <img
      src={files[tone][variant]}
      alt="GK Nexus Innovate Hub"
      draggable={false}
      className={cn(
        "h-9 w-auto max-w-full shrink-0 self-start object-contain object-left select-none transition-transform duration-500 ease-spring hover:scale-[1.03]",
        className,
      )}
    />
  );
}
