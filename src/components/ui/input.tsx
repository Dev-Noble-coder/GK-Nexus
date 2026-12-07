import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentProps, forwardRef, type ReactNode, useId, useState } from "react";
import { cn } from "@/lib/utils";

const fieldClass =
  "w-full rounded-xl bg-card px-4 type-body-sm text-fg-heading ring-1 ring-inset ring-line transition-[box-shadow,background-color] duration-200 placeholder:text-fg-caption hover:ring-divider focus:ring-2 focus:ring-ink focus:outline-none disabled:opacity-60 aria-invalid:ring-error-500";

export const Input = forwardRef<HTMLInputElement, ComponentProps<"input">>(function Input(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(fieldClass, "h-12", className)} {...props} />;
});

/** A password field with an eye button that reveals or hides what's typed. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<ComponentProps<"input">, "type">>(
  function PasswordInput({ className, ...props }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="relative">
        <input
          ref={ref}
          type={visible ? "text" : "password"}
          className={cn(fieldClass, "h-12 pr-12", className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-fg-caption transition hover:bg-surface-2 hover:text-fg-heading active:scale-90"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={visible ? "hide" : "show"}
              initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 20 }}
              transition={{ duration: 0.18 }}
            >
              {visible ? <EyeSlashIcon className="size-5" /> : <EyeIcon className="size-5" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    );
  },
);

export const Textarea =forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(function Textarea(
  { className, ...props },
  ref,
) {
  return <textarea ref={ref} className={cn(fieldClass, "min-h-28 resize-y py-3", className)} {...props} />;
});

const chevron = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%238e8c99'%3E%3Cpath d='M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z'/%3E%3C/svg%3E")`;

export const Select = forwardRef<HTMLSelectElement, ComponentProps<"select">>(function Select(
  { className, style, ...props },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cn(fieldClass, "h-12 appearance-none bg-[length:18px] bg-[position:right_14px_center] bg-no-repeat pr-10", className)}
      style={{ backgroundImage: chevron, ...style }}
      {...props}
    />
  );
});

/** A label, the control (`children` gets the id and aria props), and a hint or error under it. */
export function Field({
  label,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="type-body-sm-medium text-fg-heading">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": hint || error ? noteId : undefined,
      })}
      {(error || hint) && (
        <p id={noteId} className={cn("type-caption", error ? "text-error-500" : "text-fg-caption")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
