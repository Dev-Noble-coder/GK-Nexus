import { ArrowRightIcon, InstagramLogoIcon, TiktokLogoIcon, XLogoIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useState } from "react";
import { Logo } from "@/components/logo";
import { categories } from "@/features/catalog/lib/categories";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) return;
    setDone(true);
  }
  return (
    <div className="flex flex-col gap-4">
      <h3 className="type-h3 text-white">Get first dibs on drops.</h3>
      <p className="type-body-sm text-white/60">One email a week. New arrivals, restocks and members-only offers.</p>
      <AnimatePresence mode="wait">
        {done ? (
          <motion.p
            key="done"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex h-14 items-center rounded-full bg-lime px-6 type-body-sm-medium text-ink"
          >
            You’re in! Check your inbox for 10% off. 🎉
          </motion.p>
        ) : (
          <motion.form
            key="form"
            exit={{ opacity: 0, y: -8 }}
            onSubmit={submit}
            className="flex h-14 items-center gap-2 rounded-full bg-white/10 p-1.5 pl-6 ring-1 ring-white/10 transition focus-within:ring-lime"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              aria-label="Email address"
              className="min-w-0 flex-1 bg-transparent type-body-sm text-white placeholder:text-white/40 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="group grid size-11 place-items-center rounded-full bg-lime text-ink transition active:scale-95"
            >
              <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-0.5" weight="bold" />
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SiteFooter() {
  const columns = [
    {
      title: "Shop",
      links: Object.entries(categories).map(([id, c]) => ({
        label: c.label,
        to: "/shop" as const,
        search: { category: id as keyof typeof categories },
      })),
    },
    {
      title: "Help",
      links: [
        { label: "Track an order", to: "/account" as const },
        { label: "Shipping & delivery", to: "/shop" as const },
        { label: "Returns", to: "/shop" as const },
        { label: "Contact us", to: "/shop" as const },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About GK Nexus", to: "/" as const },
        { label: "Careers", to: "/" as const },
        { label: "Admin dashboard", to: "/admin" as const },
      ],
    },
  ];
  return (
    <footer className="mt-24 bg-ink text-white sm:mx-3 sm:mb-3 sm:rounded-3xl">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-6 pt-16 pb-10 lg:grid-cols-[1.3fr_2fr] lg:px-10">
        <div className="flex flex-col gap-10">
          <Logo tone="light" className="h-12" />
          <Newsletter />
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col gap-4">
              <h4 className="type-label text-white/40">{col.title}</h4>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      search={"search" in link ? link.search : undefined}
                      className="group inline-flex items-center gap-1 type-body-sm text-white/80 transition-colors hover:text-lime"
                    >
                      {link.label}
                      <ArrowRightIcon className="size-3 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-col-reverse items-start justify-between gap-6 border-t border-white/10 px-6 py-8 sm:flex-row sm:items-center lg:px-10">
        <p className="type-caption text-white/40">© {new Date().getFullYear()} GK Nexus. Made with care in Lagos.</p>
        <div className="flex gap-2">
          {[InstagramLogoIcon, XLogoIcon, TiktokLogoIcon].map((Icon, i) => (
            <a
              key={i}
              href="#"
              aria-label="Social link"
              className="grid size-10 place-items-center rounded-full bg-white/5 text-white/70 transition hover:-translate-y-0.5 hover:bg-lime hover:text-ink"
            >
              <Icon className="size-5" />
            </a>
          ))}
        </div>
      </div>
      <p
        aria-hidden
        className="pointer-events-none overflow-hidden px-4 pb-2 text-center font-heading text-[clamp(4rem,17vw,16rem)] leading-[0.8] font-semibold tracking-[-0.06em] text-white/[0.04] select-none"
      >
        GK NEXUS
      </p>
    </footer>
  );
}
