import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ArrowsClockwiseIcon,
  HandCoinsIcon,
  ShieldCheckIcon,
  StarIcon,
  TruckIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import { Reveal } from "@/components/reveal";
import { buttonClass } from "@/components/ui/button";
import { Img } from "@/components/ui/image";
import { Segmented } from "@/components/ui/segmented";
import { productsQuery } from "@/features/catalog/api/queries";
import type { Category, Product } from "@/features/catalog/api/schemas";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/components/product-card";
import { categories } from "@/features/catalog/lib/categories";
import { formatPrice } from "@/lib/format";
import { photo } from "@/mocks/seed";

const rotatingWords = ["elevated.", "delivered.", "curated.", "for you."];

function RotatingWord() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % rotatingWords.length), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={rotatingWords[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative inline-block pb-[0.08em] whitespace-nowrap"
        >
          <span className="relative z-10">{rotatingWords[index]}</span>
          <motion.span
            aria-hidden
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 bottom-[0.12em] h-[0.3em] origin-left rounded-full bg-lime"
          />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Hero({ featured }: { featured?: Product }) {
  return (
    <section className="mx-auto grid max-w-[1400px] gap-3 px-3 pt-2 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:px-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex min-h-[520px] flex-col justify-between overflow-hidden rounded-3xl bg-card p-7 shadow-card sm:p-12"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-lime/40 blur-3xl"
        />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 left-10 size-80 rounded-full bg-violet/15 blur-3xl" />

        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="relative inline-flex w-fit items-center gap-2 rounded-full bg-surface-2 py-1.5 pr-4 pl-1.5 type-caption text-fg-heading"
        >
          <span className="rounded-full bg-ink px-2.5 py-1 text-lime">New</span>
          Winter ’26 drop is live
        </motion.span>

        <div className="relative flex flex-col gap-6 py-10">
          <h1 className="type-display max-w-[11ch]">
            Everyday goods, <RotatingWord />
          </h1>
          <p className="max-w-md type-body-lg text-fg-body">
            Thoughtfully made audio, apparel and accessories, from brands we love, delivered to your door across Nigeria.
          </p>
          <div className="grid gap-3 sm:flex sm:flex-wrap">
            <Link to="/shop" className={buttonClass({ size: "lg", className: "group w-full sm:w-auto" })}>
              Shop the collection
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
            <Link to="/shop" search={{ tag: "sale" }} className={buttonClass({ size: "lg", variant: "outline", className: "w-full sm:w-auto" })}>
              Explore deals
            </Link>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="flex -space-x-2.5">
            {["1494790108377-be9c29b29330", "1507003211169-0a1dd7228f2d", "1438761681033-6461ffad8d80"].map((id, i) => (
              <motion.img
                key={id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.08 }}
                src={photo(id, 80)}
                alt=""
                className="size-10 rounded-full object-cover ring-[3px] ring-card"
              />
            ))}
          </div>
          <div>
            <p className="flex items-center gap-1 type-body-sm-medium text-fg-heading">
              {Array.from({ length: 5 }, (_, i) => (
                <StarIcon key={i} weight="fill" className="size-4 text-warning-500" />
              ))}
              <span className="ml-1">4.9</span>
            </p>
            <p className="type-caption text-fg-caption">from 12,400+ happy customers</p>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-[1.5fr_1fr]">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="group relative min-h-80 overflow-hidden rounded-3xl"
        >
          <Img
            src={photo("1483985988355-763728e1935b", 1200)}
            alt="Shopper carrying bags"
            className="absolute inset-0"
            imgClassName="transition-transform duration-[1.5s] ease-out-expo group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent" />
          {featured && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <Link
                to="/products/$slug"
                params={{ slug: featured.slug }}
                className="absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white/85 p-2 pr-4 shadow-float backdrop-blur-md transition hover:-translate-y-1 hover:bg-white sm:bottom-6 sm:left-6"
              >
                <Img src={featured.image} alt="" className="size-14 rounded-xl" />
                <div>
                  <p className="type-caption text-fg-caption">Trending now</p>
                  <p className="type-body-sm-medium text-fg-heading">{featured.name}</p>
                  <p className="type-price text-fg-heading">{formatPrice(featured.price)}</p>
                </div>
                <ArrowUpRightIcon className="ml-2 size-5 text-fg-heading" />
              </Link>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <Link
            to="/shop"
            search={{ tag: "sale" }}
            className="group relative flex h-full min-h-56 flex-col justify-between overflow-hidden rounded-3xl bg-lime p-7"
          >
            <span className="type-label text-ink/60">Limited time</span>
            <div className="relative z-10">
              <p className="font-heading text-[4.5rem] leading-[0.85] font-semibold tracking-[-0.05em] text-ink">
                −30%
              </p>
              <p className="mt-2 flex items-center gap-2 type-body-sm-medium text-ink">
                On audio & wearables
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" weight="bold" />
              </p>
            </div>
            <img
              src={photo("1609081219090-a6d81d3085bf", 500)}
              alt=""
              className="absolute -right-6 -bottom-8 w-52 rotate-[-8deg] rounded-3xl object-cover shadow-float transition-transform duration-700 ease-spring group-hover:rotate-0 group-hover:scale-105 sm:w-56"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function Perks() {
  const perks = [
    { icon: TruckIcon, title: "Fast delivery", text: "1–3 days in Lagos & Abuja" },
    { icon: HandCoinsIcon, title: "Pay on delivery", text: "Or card & bank transfer" },
    { icon: ArrowsClockwiseIcon, title: "30-day returns", text: "No questions asked" },
    { icon: ShieldCheckIcon, title: "Authentic only", text: "Sourced from brands directly" },
  ];
  return (
    <section className="mx-auto mt-3 grid max-w-[1400px] grid-cols-2 gap-3 px-3 sm:px-6 lg:grid-cols-4 lg:px-10">
      {perks.map((perk, i) => (
        <Reveal key={perk.title} delay={i * 0.06}>
          <div className="group flex items-center gap-4 rounded-3xl bg-card p-5 shadow-card">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-2 text-ink transition-[background-color,transform] duration-500 ease-spring group-hover:-rotate-6 group-hover:bg-lime">
              <perk.icon className="size-6" />
            </span>
            <div>
              <p className="type-body-sm-medium text-fg-heading">{perk.title}</p>
              <p className="type-caption text-fg-caption">{perk.text}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </section>
  );
}

function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-6">
      <div className="flex flex-col gap-3">
        <span className="type-label text-violet">{eyebrow}</span>
        <h2 className="type-h1 max-w-xl">{title}</h2>
      </div>
      {action}
    </Reveal>
  );
}

function CategoryRail({ counts }: { counts: Partial<Record<Category, number>> }) {
  return (
    <section className="mx-auto mt-28 flex max-w-[1400px] flex-col gap-10 px-4 sm:px-6 lg:px-10">
      <SectionHeading
        eyebrow="Browse by category"
        title="Find your next favourite thing."
        action={
          <Link to="/shop" className={buttonClass({ variant: "outline", className: "group" })}>
            View all
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </Link>
        }
      />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
        {(Object.entries(categories) as [Category, (typeof categories)[Category]][]).map(([id, cat], i) => (
          <Reveal key={id} delay={i * 0.05} className="w-40 shrink-0 snap-start sm:w-auto">
            <Link
              to="/shop"
              search={{ category: id }}
              className="group flex flex-col gap-3 rounded-3xl bg-card p-2 pb-4 shadow-card transition-transform duration-500 ease-spring hover:-translate-y-1.5"
            >
              <Img
                src={cat.image}
                alt=""
                className="aspect-square rounded-2xl"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-110"
              />
              <div className="flex items-center justify-between px-2">
                <div>
                  <p className="type-body-sm-medium text-fg-heading">{cat.label}</p>
                  <p className="type-caption text-fg-caption">{counts[id] ?? 0} items</p>
                </div>
                <span className="grid size-8 place-items-center rounded-full bg-surface-2 transition-[background-color,transform] duration-300 group-hover:rotate-[-45deg] group-hover:bg-lime">
                  <ArrowRightIcon className="size-4" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

type Filter = "all" | "new" | "bestseller" | "sale";

function Trending({ products, isPending }: { products: Product[]; isPending: boolean }) {
  const [filter, setFilter] = useState<Filter>("all");
  const list = (filter === "all" ? products : products.filter((p) => p.tags.includes(filter)))
    .toSorted((a, b) => b.sold - a.sold)
    .slice(0, 8);
  return (
    <section className="mx-auto mt-28 flex max-w-[1400px] flex-col gap-10 px-4 sm:px-6 lg:px-10">
      <SectionHeading
        eyebrow="Trending this week"
        title="What everyone’s adding to their bag."
        action={
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "new", label: "New in" },
              { value: "bestseller", label: "Bestsellers" },
              { value: "sale", label: "On sale" },
            ]}
          />
        }
      />
      {isPending ? <ProductGridSkeleton /> : <ProductGrid key={filter} products={list} />}
    </section>
  );
}

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, end.getTime() - now);
  return {
    h: Math.floor(diff / 3.6e6),
    m: Math.floor((diff % 3.6e6) / 6e4),
    s: Math.floor((diff % 6e4) / 1000),
  };
}

function Digit({ value, label }: { value: number; label: string }) {
  const text = value.toString().padStart(2, "0");
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white/10 font-heading text-3xl font-semibold text-white tabular-nums sm:h-20 sm:w-20 sm:text-4xl">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="type-caption text-white/50">{label}</span>
    </div>
  );
}

function DealBanner({ product }: { product?: Product }) {
  const { h, m, s } = useCountdown();
  if (!product) return null;
  return (
    <Reveal className="mx-auto mt-28 max-w-[1400px] px-3 sm:px-6 lg:px-10">
      <div className="relative grid overflow-hidden rounded-3xl bg-ink lg:grid-cols-2">
        <div aria-hidden className="absolute top-1/2 left-1/3 size-[40rem] -translate-y-1/2 rounded-full bg-violet/30 blur-[120px]" />
        <div className="relative flex flex-col gap-8 p-8 sm:p-14">
          <span className="w-fit rounded-full bg-lime px-3 py-1 type-label text-ink">Deal of the day</span>
          <div className="flex flex-col gap-4">
            <h2 className="type-h1 text-white">{product.name}</h2>
            <p className="max-w-md type-body text-white/60">{product.description}</p>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-heading text-4xl font-semibold text-lime">{formatPrice(product.price)}</span>
            {product.compareAt && (
              <span className="type-body text-white/40 line-through">{formatPrice(product.compareAt)}</span>
            )}
          </div>
          <div className="flex gap-3">
            <Digit value={h} label="hours" />
            <Digit value={m} label="mins" />
            <Digit value={s} label="secs" />
          </div>
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className={buttonClass({ variant: "accent", size: "lg", className: "group w-full sm:w-fit" })}
          >
            Grab the deal
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" weight="bold" />
          </Link>
        </div>
        <div className="relative min-h-80 lg:min-h-full">
          <motion.div
            className="absolute inset-6 lg:inset-10"
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <Img src={product.gallery[0] ?? product.image} alt={product.name} className="size-full rounded-3xl" />
          </motion.div>
        </div>
      </div>
    </Reveal>
  );
}

function Editorial() {
  const stories = [
    { img: "1490481651871-ab68de25d43d", title: "The capsule wardrobe, simplified", tag: "Style notes" },
    { img: "1441986300917-64674bd600d8", title: "Inside our Lagos pop-up studio", tag: "Behind the scenes" },
  ];
  return (
    <section className="mx-auto mt-28 grid max-w-[1400px] gap-3 px-3 sm:px-6 md:grid-cols-2 lg:px-10">
      {stories.map((story, i) => (
        <Reveal key={story.title} delay={i * 0.1}>
          <Link to="/shop" search={{ category: "apparel" }} className="group relative block aspect-[4/3] overflow-hidden rounded-3xl">
            <Img
              src={photo(story.img, 1200)}
              alt=""
              className="absolute inset-0"
              imgClassName="transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-7 sm:p-10">
              <div className="flex flex-col gap-2">
                <span className="type-label text-lime">{story.tag}</span>
                <h3 className="type-h2 max-w-sm text-white">{story.title}</h3>
              </div>
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-500 ease-spring group-hover:rotate-45 group-hover:scale-110">
                <ArrowUpRightIcon className="size-6" />
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </section>
  );
}

export function HomePage() {
  const { data, isPending } = useQuery(productsQuery());
  const products = (data ?? []).filter((p) => p.status === "active");
  const counts: Partial<Record<Category, number>> = {};
  for (const p of products) counts[p.category] = (counts[p.category] ?? 0) + 1;
  const featured = products.find((p) => p.slug === "aura-wireless-headphones") ?? products[0];
  const deal = products.find((p) => p.slug === "nexus-watch-series-3") ?? products[1];

  return (
    <>
      <Hero featured={featured} />
      <Perks />
      <CategoryRail counts={counts} />
      <Trending products={products} isPending={isPending} />
      <DealBanner product={deal} />
      <Editorial />
    </>
  );
}
