import { ArrowSquareOutIcon, type Icon, SignOutIcon, XIcon } from "@phosphor-icons/react";
import { Link, type LinkProps, useMatchRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect } from "react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

export type NavItem = { to: LinkProps["to"]; label: string; icon: Icon; badge?: number };
export type NavGroup = { label: string; items: NavItem[] };

/**
 * A dashboard's navigation: logo, groups of links (the active one has a sliding ink pill with
 * a lime icon), then the footer (store link, log out). On small screens it slides in over the page.
 */
export function DashboardSidebar({
  home,
  groups,
  open,
  onClose,
  onLogOut,
  footer,
}: {
  home: LinkProps["to"];
  groups: NavGroup[];
  open: boolean;
  onClose: () => void;
  onLogOut: () => void;
  footer?: ReactNode;
}) {
  const matchRoute = useMatchRoute();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center justify-between px-6">
        <Link to={home} onClick={onClose}>
          <Logo />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="grid size-9 place-items-center rounded-full hover:bg-surface-2 lg:hidden"
        >
          <XIcon className="size-5" />
        </button>
      </div>
      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pt-4">
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-1">
            {group.label && <p className="mb-1 px-4 type-label text-fg-caption">{group.label}</p>}
            {group.items.map((item) => {
              // The dashboard home is every page's parent, so only match it exactly.
              const active = !!matchRoute({ to: item.to, fuzzy: item.to !== home });
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={onClose}
                  className={cn(
                    "group relative flex h-11 items-center gap-3 rounded-xl px-4 type-body-sm-medium transition-colors",
                    active ? "text-white" : "text-fg-body hover:bg-surface-2 hover:text-fg-heading",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="dash-nav-active"
                      className="absolute inset-0 rounded-xl bg-ink"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <item.icon
                    weight={active ? "fill" : "regular"}
                    className={cn(
                      "relative size-5 shrink-0 transition-transform duration-300 group-hover:scale-110",
                      active && "text-lime",
                    )}
                  />
                  <span className="relative flex-1">{item.label}</span>
                  {!!item.badge && (
                    <span
                      className={cn(
                        "relative grid h-5 min-w-5 place-items-center rounded-full px-1.5 type-caption",
                        active ? "bg-lime text-ink" : "bg-error-500 text-white",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="flex flex-col gap-1 p-3">
        {footer}
        <Link
          to="/"
          className="flex h-11 items-center gap-3 rounded-xl px-4 type-body-sm-medium text-fg-body transition-colors hover:bg-surface-2 hover:text-fg-heading"
        >
          <ArrowSquareOutIcon className="size-5" /> View storefront
        </Link>
        <button
          type="button"
          onClick={onLogOut}
          className="flex h-11 items-center gap-3 rounded-xl px-4 type-body-sm-medium text-fg-body transition-colors hover:bg-error-100 hover:text-error-500"
        >
          <SignOutIcon className="size-5" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 border-r border-line bg-card lg:block">{content}</aside>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 bg-card shadow-float lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/** A page's title row: heading + short description on the left, actions on the right. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="type-h2">{title}</h1>
        {description && <p className="type-body-sm text-fg-caption">{description}</p>}
      </div>
      {actions && <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">{actions}</div>}
    </div>
  );
}

/** A white rounded panel for dashboard blocks, with an optional title row. */
export function Panel({
  title,
  action,
  className,
  children,
}: {
  title?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-5 rounded-3xl bg-card p-5 ring-1 ring-line sm:p-6", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          {title && <h2 className="type-h4">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
