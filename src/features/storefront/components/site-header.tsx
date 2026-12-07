import {
  HeartIcon,
  ListIcon,
  MagnifyingGlassIcon,
  PackageIcon,
  ShoppingBagOpenIcon,
  SignInIcon,
  SignOutIcon,
  SquaresFourIcon,
  UserIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";
import { Menu, MenuItem } from "@/components/ui/menu";
import { Sheet } from "@/components/ui/overlay";
import { settingsQuery } from "@/features/admin/api/queries";
import { categories } from "@/features/catalog/lib/categories";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useCartCount, useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

const navLinks = [
  { label: "Shop all", to: "/shop", search: {} },
  { label: "New in", to: "/shop", search: { tag: "new" as const } },
  { label: "Bestsellers", to: "/shop", search: { tag: "bestseller" as const } },
  { label: "Sale", to: "/shop", search: { tag: "sale" as const } },
];

function AnnouncementBar() {
  const { data } = useQuery(settingsQuery());
  const message = data?.announcement;
  if (!message) return <div className="h-9 bg-ink" />;
  const items = [message, "New drops every Friday", "Pay on delivery available", "30-day easy returns"];
  return (
    <div className="relative flex h-9 overflow-hidden bg-ink text-white">
      <div className="flex w-max animate-marquee items-center hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {items.map((item) => (
              <span key={item} className="flex items-center gap-6 px-6 type-caption whitespace-nowrap">
                {item}
                <span className="size-1 rounded-full bg-lime" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function CartButton() {
  const count = useCartCount();
  const pulse = useCartStore((s) => s.pulse);
  const setOpen = useCartStore((s) => s.setOpen);
  return (
    <motion.button
      key={pulse}
      type="button"
      onClick={() => setOpen(true)}
      aria-label={`Open bag, ${count} items`}
      animate={pulse ? { scale: [1, 1.18, 0.94, 1], rotate: [0, -8, 6, 0] } : undefined}
      transition={{ duration: 0.55 }}
      className="relative grid size-11 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-ink-soft"
    >
      <ShoppingBagOpenIcon className="size-5" />
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 18 }}
            className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1 type-caption text-ink ring-2 ring-surface"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function SearchBox({ onDone }: { onDone?: () => void }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  return (
    <form
      role="search"
      className="relative"
      onSubmit={(event) => {
        event.preventDefault();
        void navigate({ to: "/shop", search: value.trim() ? { q: value.trim() } : {} });
        onDone?.();
      }}
    >
      <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-fg-caption" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search headphones, sneakers…"
        aria-label="Search products"
        className="h-11 w-full rounded-full bg-surface-2 pr-4 pl-11 type-body-sm text-fg-heading transition-[box-shadow,background-color,width] duration-300 placeholder:text-fg-caption focus:bg-card focus:ring-2 focus:ring-ink focus:outline-none lg:w-56 lg:focus:w-72"
      />
    </form>
  );
}

function AccountMenu() {
  const user = useAuthStore((s) => s.user);
  const logOut = useAuthStore((s) => s.logOut);
  const navigate = useNavigate();
  if (!user) {
    return (
      <Link
        to="/login"
        className="hidden h-11 items-center gap-2 rounded-full px-4 type-body-sm-medium whitespace-nowrap text-fg-heading transition hover:bg-surface-2 sm:flex"
      >
        <SignInIcon className="size-[18px]" />
        Sign in
      </Link>
    );
  }
  return (
    <Menu
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label="Account menu"
          className="grid size-11 place-items-center rounded-full bg-violet-soft type-body-sm-medium text-violet ring-2 ring-transparent transition hover:ring-violet/30"
        >
          {initials(user.name)}
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="flex flex-col px-3 pt-2 pb-3">
            <span className="type-body-sm-medium text-fg-heading">{user.name}</span>
            <span className="truncate type-caption text-fg-caption">{user.email}</span>
          </div>
          <MenuItem icon={<PackageIcon />} onClick={() => { close(); void navigate({ to: "/account" }); }}>
            My orders
          </MenuItem>
          <MenuItem icon={<HeartIcon />} onClick={() => { close(); void navigate({ to: "/wishlist" }); }}>
            Wishlist
          </MenuItem>
          {user.role === "admin" && (
            <MenuItem icon={<SquaresFourIcon />} onClick={() => { close(); void navigate({ to: "/admin" }); }}>
              Admin dashboard
            </MenuItem>
          )}
          <div className="my-1 h-px bg-line" />
          <MenuItem
            icon={<SignOutIcon />}
            tone="danger"
            onClick={() => {
              close();
              logOut();
              toast("Signed out. See you soon!");
            }}
          >
            Sign out
          </MenuItem>
        </>
      )}
    </Menu>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const user = useAuthStore((s) => s.user);
  return (
    <Sheet open={open} onClose={onClose} side="left" title={<Logo />}>
      <div className="flex flex-col gap-8">
        <SearchBox onDone={onClose} />
        <nav className="flex flex-col">
          {navLinks.map((link, i) => (
            <motion.div
              key={link.label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <Link
                to={link.to}
                search={link.search}
                onClick={onClose}
                className="block border-b border-line py-4 type-h3 transition-colors hover:text-violet"
              >
                {link.label}
              </Link>
            </motion.div>
          ))}
        </nav>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(categories).map(([id, cat]) => (
            <Link
              key={id}
              to="/shop"
              search={{ category: id as keyof typeof categories }}
              onClick={onClose}
              className="flex items-center gap-2 rounded-2xl bg-surface-2 p-3 type-body-sm-medium text-fg-heading transition hover:bg-line"
            >
              <cat.icon className="size-5" />
              {cat.label}
            </Link>
          ))}
        </div>
        {user ? (
          <div className="grid grid-cols-2 gap-2">
            <Link to="/account" onClick={onClose} className={buttonClass({ size: "lg", className: user.role === "admin" ? "" : "col-span-2" })}>
              <PackageIcon /> My orders
            </Link>
            {user.role === "admin" && (
              <Link to="/admin" onClick={onClose} className={buttonClass({ size: "lg", variant: "accent" })}>
                <SquaresFourIcon /> Admin
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link to="/login" onClick={onClose} className={buttonClass({ size: "lg", className: "w-full" })}>
              <UserIcon /> Sign in
            </Link>
            <Link to="/login" search={{ mode: "signup" }} onClick={onClose} className={buttonClass({ size: "lg", variant: "outline", className: "w-full" })}>
              Create account
            </Link>
          </div>
        )}
      </div>
    </Sheet>
  );
}

/** Announcement marquee, then a sticky bar that gains a frosted background once you scroll. */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  const { scrollY } = useScroll();
  const wishlistCount = useWishlistStore((s) => s.ids.length);
  const location = useRouterState({ select: (s) => s.location });
  const activeTag = (location.search as { tag?: string }).tag;

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 40);
    // Tuck the bar away when scrolling down fast, bring it back on any scroll up.
    setHidden(y > 400 && y > last.current + 4);
    if (y < last.current - 4 || y < 400) setHidden(false);
    last.current = y;
  });

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <>
      <AnnouncementBar />
      <motion.header
        animate={{ y: hidden ? "-110%" : 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "sticky top-0 z-30 transition-[background-color,box-shadow,backdrop-filter] duration-300",
          scrolled ? "bg-surface/80 shadow-[0_1px_0_var(--line)] backdrop-blur-xl" : "bg-surface",
        )}
      >
        <div className="mx-auto flex h-20 max-w-[1400px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            className="-ml-2 grid size-11 place-items-center rounded-full hover:bg-surface-2 lg:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            {menuOpen ? <XIcon className="size-6" /> : <ListIcon className="size-6" />}
          </button>
          <Link to="/" aria-label="GK Nexus home">
            <Logo />
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex xl:ml-6">
            {navLinks.map((link) => {
              const active =
                location.pathname === "/shop" &&
                (link.search.tag ? activeTag === link.search.tag : !activeTag);
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  search={link.search}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 type-body-sm-medium whitespace-nowrap transition-colors xl:px-4",
                    active ? "text-fg-heading" : "text-fg-body hover:text-fg-heading",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-card shadow-card"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative">
                    {link.label}
                    {link.search.tag === "sale" && (
                      <span className="ml-1.5 inline-block size-1.5 -translate-y-0.5 rounded-full bg-error-500" />
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <div className="hidden md:block lg:hidden xl:block">
              <SearchBox />
            </div>
            <Link
              to="/shop"
              aria-label="Search products"
              className="hidden size-11 place-items-center rounded-full text-fg-heading transition hover:bg-surface-2 lg:grid xl:hidden"
            >
              <MagnifyingGlassIcon className="size-[22px]" />
            </Link>
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} saved`}
              className="relative grid size-11 place-items-center rounded-full text-fg-heading transition hover:bg-surface-2"
            >
              <HeartIcon className="size-[22px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-2 right-2 size-2 rounded-full bg-error-500 ring-2 ring-surface" />
              )}
            </Link>
            <AccountMenu />
            <CartButton />
          </div>
        </div>
      </motion.header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
