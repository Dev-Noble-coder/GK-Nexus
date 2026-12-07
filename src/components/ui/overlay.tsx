import { XIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/** Esc closes, the page behind doesn't scroll, and focus moves into the panel. */
function useModalBehaviour(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);
  return panelRef;
}

function Backdrop({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    />
  );
}

function Header({ title, description, titleId, onClose }: {
  title: ReactNode;
  description?: ReactNode;
  titleId: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 id={titleId} className="type-h3">
          {title}
        </h2>
        {description && <p className="type-body-sm text-fg-caption">{description}</p>}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="-mt-1 -mr-1 grid size-9 shrink-0 place-items-center rounded-full text-fg-body transition hover:rotate-90 hover:bg-surface-2 hover:text-fg-heading"
      >
        <XIcon className="size-5" />
      </button>
    </div>
  );
}

/** A centred dialog that springs up from slightly below. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const titleId = useId();
  const panelRef = useModalBehaviour(open, onClose);
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClose={onClose} />
          <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal
              aria-labelledby={titleId}
              tabIndex={-1}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className={cn(
                "pointer-events-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col gap-6 overflow-hidden rounded-3xl bg-card p-6 shadow-float outline-none sm:p-8",
                className,
              )}
            >
              <Header title={title} description={description} titleId={titleId} onClose={onClose} />
              {children && <div className="-mx-1 flex-1 overflow-y-auto px-1">{children}</div>}
              {footer && <div className="flex flex-wrap justify-end gap-3 max-sm:[&>*]:flex-1">{footer}</div>}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** A panel that slides in from the right (or left), e.g. the cart and the mobile menu. */
export function Sheet({
  open,
  onClose,
  title,
  description,
  side = "right",
  children,
  footer,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  side?: "left" | "right";
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const titleId = useId();
  const panelRef = useModalBehaviour(open, onClose);
  const offscreen = side === "right" ? "100%" : "-100%";
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClose={onClose} />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            className={cn(
              "fixed inset-y-0 z-50 flex w-full max-w-md flex-col bg-card shadow-float outline-none",
              side === "right" ? "right-0 sm:rounded-l-3xl" : "left-0 sm:rounded-r-3xl",
              className,
            )}
          >
            <div className="border-b border-line p-6">
              <Header title={title} description={description} titleId={titleId} onClose={onClose} />
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
            {footer && <div className="border-t border-line p-6">{footer}</div>}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
