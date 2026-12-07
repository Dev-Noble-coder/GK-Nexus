import { type ComponentProps, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

const variants = {
  primary: "bg-ink text-white hover:bg-ink-soft shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]",
  accent: "bg-lime text-ink hover:brightness-95",
  outline: "bg-card text-fg-heading ring-1 ring-inset ring-line hover:ring-divider hover:bg-surface",
  soft: "bg-surface-2 text-fg-heading hover:bg-line",
  ghost: "text-fg-body hover:bg-surface-2 hover:text-fg-heading",
  danger: "bg-error-500 text-white hover:bg-error-700",
} as const;

const sizes = {
  sm: "h-9 px-3.5 gap-1.5 rounded-full type-body-sm-medium [&_svg]:size-4",
  md: "h-11 px-5 gap-2 rounded-full type-body-sm-medium [&_svg]:size-[18px]",
  lg: "h-14 px-7 gap-2.5 rounded-full type-body-sm-medium [&_svg]:size-5",
  icon: "size-10 rounded-full [&_svg]:size-5",
  "icon-sm": "size-8 rounded-full [&_svg]:size-4",
} as const;

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

const base =
  "relative inline-flex shrink-0 items-center justify-center whitespace-nowrap select-none transition-[background-color,box-shadow,transform,filter,color] duration-200 ease-out-expo focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0";

/** Button styles, also for links (TanStack `<Link>` or `<a>`). */
export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

/** Every clickable action. Presses in a touch (scale) and shows a spinner while `loading`. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, loading, disabled, children, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass({ variant, size, className })}
      {...props}
    >
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner />
        </span>
      )}
      <span className={cn("inline-flex items-center gap-[inherit]", loading && "invisible")}>{children}</span>
    </button>
  );
});
