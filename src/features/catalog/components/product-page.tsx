import {
  ArrowsClockwiseIcon,
  CaretDownIcon,
  CheckIcon,
  HandCoinsIcon,
  ShoppingBagOpenIcon,
  SmileySadIcon,
  TruckIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Img } from "@/components/ui/image";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { Rating } from "@/components/ui/rating";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { productQuery, productsQuery } from "../api/queries";
import type { Product } from "../api/schemas";
import { categories, discountPercent, tagMeta } from "../lib/categories";
import { ProductGrid, WishlistButton } from "./product-card";

function Gallery({ product }: { product: Product }) {
  const images = product.gallery.length ? product.gallery : [product.image];
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="flex flex-col-reverse gap-3 lg:sticky lg:top-28 lg:flex-row">
      {images.length > 1 && (
        <div className="flex gap-3 lg:flex-col">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              className="relative size-20 overflow-hidden rounded-2xl"
            >
              <Img src={src} alt="" className={cn("size-full transition-opacity", i !== index && "opacity-60 hover:opacity-100")} />
              {i === index && (
                <motion.span layoutId="thumb-ring" className="absolute inset-0 rounded-2xl ring-2 ring-ink ring-inset" />
              )}
            </button>
          ))}
        </div>
      )}
      <div
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-3xl bg-surface-2"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={images[index]}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <Img
              src={images[index]}
              alt={product.name}
              loading="eager"
              className="size-full"
              imgClassName="transition-transform duration-300 ease-out"
              style={zoom ? { transform: "scale(1.6)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute top-4 left-4 flex gap-1.5">
          {product.tags.map((t) => (
            <Badge key={t} tone={tagMeta[t].tone}>
              {tagMeta[t].label}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

function Accordion({ items }: { items: { title: string; body: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, i) => (
        <div key={item.title}>
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between py-5 text-left type-body-sm-medium text-fg-heading"
          >
            {item.title}
            <motion.span animate={{ rotate: open === i ? 180 : 0 }} transition={{ duration: 0.3 }}>
              <CaretDownIcon className="size-5" />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="pb-5 type-body-sm text-fg-body">{item.body}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function Details({ product }: { product: Product }) {
  const add = useCartStore((s) => s.add);
  const setOpen = useCartStore((s) => s.setOpen);
  const [color, setColor] = useState(product.colors[0]?.name ?? null);
  const [size, setSize] = useState(product.sizes[0] ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const off = discountPercent(product.price, product.compareAt);
  const soldOut = product.stock === 0;

  function addToBag() {
    add({ productId: product.id, color, size }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    toast.success("Added to bag", {
      description: `${qty} × ${product.name}`,
      action: { label: "View bag", onClick: () => setOpen(true) },
    });
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-3">
        <Link
          to="/shop"
          search={{ category: product.category }}
          className="w-fit type-label text-violet hover:underline"
        >
          {product.brand} · {categories[product.category].label}
        </Link>
        <h1 className="type-h1">{product.name}</h1>
        <Rating value={product.rating} reviews={product.reviews} className="type-body-sm" />
      </div>

      <div className="flex items-center gap-3">
        <span className="font-heading text-3xl font-semibold tracking-tight text-fg-heading">
          {formatPrice(product.price)}
        </span>
        {off > 0 && (
          <>
            <span className="type-body text-fg-caption line-through">{formatPrice(product.compareAt!)}</span>
            <Badge tone="error">Save {off}%</Badge>
          </>
        )}
      </div>

      <p className="type-body text-fg-body">{product.description}</p>

      {product.colors.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="type-body-sm text-fg-caption">
            Colour: <span className="type-body-sm-medium text-fg-heading">{color}</span>
          </p>
          <div className="flex gap-2.5">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColor(c.name)}
                aria-label={c.name}
                aria-pressed={color === c.name}
                className="relative grid size-11 place-items-center rounded-full"
              >
                {color === c.name && (
                  <motion.span layoutId="swatch-ring" className="absolute inset-0 rounded-full ring-2 ring-ink" />
                )}
                <span
                  className="size-8 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110"
                  style={{ background: c.hex }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {product.sizes.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="type-body-sm text-fg-caption">
            Size: <span className="type-body-sm-medium text-fg-heading">{size}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={cn(
                  "relative h-11 min-w-14 rounded-full px-4 type-body-sm-medium transition-colors",
                  size === s ? "text-white" : "bg-card text-fg-heading ring-1 ring-line hover:ring-ink",
                )}
              >
                {size === s && (
                  <motion.span
                    layoutId="size-active"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <span className="relative">{s}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex gap-3">
          <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, product.stock)} />
          <Button size="lg" className="flex-1" onClick={addToBag} disabled={soldOut}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={added ? "added" : "add"}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2"
              >
                {soldOut ? (
                  "Sold out"
                ) : added ? (
                  <>
                    <CheckIcon weight="bold" /> Added to bag
                  </>
                ) : (
                  <>
                    <ShoppingBagOpenIcon /> Add to bag · {formatPrice(product.price * qty)}
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </Button>
          <WishlistButton product={product} className="size-14 shadow-none ring-1 ring-line" />
        </div>
        <p className={cn("flex items-center gap-2 type-caption", product.stock < 10 ? "text-warning-700" : "text-success-700")}>
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-current" />
          </span>
          {soldOut ? "Out of stock. Back soon" : product.stock < 10 ? `Only ${product.stock} left, order soon` : "In stock, ships within 24 hours"}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: TruckIcon, label: "Free delivery over ₦150k" },
          { icon: HandCoinsIcon, label: "Pay on delivery" },
          { icon: ArrowsClockwiseIcon, label: "30-day returns" },
        ].map((perk) => (
          <div key={perk.label} className="flex flex-col items-center gap-2 rounded-2xl bg-card p-4 text-center shadow-card">
            <perk.icon className="size-6 text-fg-heading" />
            <span className="type-caption text-fg-body">{perk.label}</span>
          </div>
        ))}
      </div>

      <Accordion
        items={[
          {
            title: "Highlights",
            body: (
              <ul className="grid gap-2 sm:grid-cols-2">
                {(product.highlights.length ? product.highlights : ["Quality checked by our team"]).map((h) => (
                  <li key={h} className="flex items-center gap-2">
                    <span className="grid size-5 place-items-center rounded-full bg-lime">
                      <CheckIcon className="size-3 text-ink" weight="bold" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            ),
          },
          {
            title: "Delivery",
            body: "Lagos & Abuja: 1–3 working days. Rest of Nigeria: 3–6 working days. Free on orders over ₦150,000, otherwise a flat ₦3,500.",
          },
          {
            title: "Returns",
            body: "Changed your mind? Return unused items in their original packaging within 30 days for a full refund. We’ll even arrange the pickup.",
          },
        ]}
      />
    </div>
  );
}

export function ProductPage({ slug }: { slug: string }) {
  const { data: product, isPending } = useQuery(productQuery(slug));
  const { data: all } = useQuery(productsQuery());

  if (isPending) {
    return (
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 pt-6 sm:px-6 lg:grid-cols-2 lg:px-10">
        <div className="skeleton aspect-[4/5] rounded-3xl" />
        <div className="flex flex-col gap-4 pt-4">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-12 w-3/4" />
          <div className="skeleton h-8 w-40" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-14 w-full rounded-full" />
        </div>
      </div>
    );
  }

  if (!product || product.status !== "active") {
    return (
      <EmptyState
        icon={<SmileySadIcon />}
        title="We couldn’t find that product"
        description="It may have sold out for good or moved. Plenty more where that came from."
        action={
          <Link to="/shop" className={buttonClass()}>
            Back to the shop
          </Link>
        }
      />
    );
  }

  const related = (all ?? [])
    .filter((p) => p.id !== product.id && p.status === "active" && p.category === product.category)
    .concat((all ?? []).filter((p) => p.id !== product.id && p.status === "active" && p.category !== product.category))
    .slice(0, 4);

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-24 px-4 pt-6 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-6">
        <nav className="flex items-center gap-2 type-caption text-fg-caption">
          <Link to="/" className="hover:text-fg-heading">Home</Link>
          <span>/</span>
          <Link to="/shop" search={{ category: product.category }} className="hover:text-fg-heading">
            {categories[product.category].label}
          </Link>
          <span>/</span>
          <span className="truncate text-fg-heading">{product.name}</span>
        </nav>
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Gallery product={product} />
          <Details product={product} />
        </div>
      </div>
      {related.length > 0 && (
        <section className="flex flex-col gap-8">
          <h2 className="type-h2">You might also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
