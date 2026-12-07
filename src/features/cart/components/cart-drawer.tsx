import { ShoppingBagOpenIcon, TrashIcon, TruckIcon } from "@phosphor-icons/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Img } from "@/components/ui/image";
import { Sheet } from "@/components/ui/overlay";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/stores/cart-store";
import { type CartDetailLine, useCartDetails } from "../lib/use-cart-details";

export function FreeShippingMeter({ progress, remaining }: { progress: number; remaining: number }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl bg-lime-soft p-4">
      <p className="flex items-center gap-2 type-body-sm text-fg-heading">
        <TruckIcon className="size-5 shrink-0" />
        {remaining > 0 ? (
          <span>
            You’re <strong>{formatPrice(remaining)}</strong> away from free delivery
          </span>
        ) : (
          <strong>Nice! Your delivery is on us 🎉</strong>
        )}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-card">
        <motion.div
          className="h-full rounded-full bg-ink"
          initial={false}
          animate={{ width: `${progress * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}

export function CartLineRow({ line, compact }: { line: CartDetailLine; compact?: boolean }) {
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const setOpen = useCartStore((s) => s.setOpen);
  const options = [line.color, line.size].filter(Boolean).join(" · ");
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, height: 0, marginTop: 0, transition: { duration: 0.3 } }}
      className="flex gap-4"
    >
      <Link
        to="/products/$slug"
        params={{ slug: line.product.slug }}
        onClick={() => setOpen(false)}
        className="shrink-0"
      >
        <Img src={line.product.image} alt={line.product.name} className={compact ? "size-20 rounded-2xl" : "size-24 rounded-2xl"} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate type-body-sm-medium text-fg-heading">{line.product.name}</p>
            {options && <p className="type-caption text-fg-caption">{options}</p>}
          </div>
          <p className="type-price shrink-0 text-fg-heading">{formatPrice(line.product.price * line.qty)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <QuantityStepper size="sm" value={line.qty} max={Math.max(1, line.product.stock)} onChange={(qty) => setQty(line.key, qty)} />
          <button
            type="button"
            onClick={() => remove(line.key)}
            aria-label={`Remove ${line.product.name}`}
            className="grid size-9 place-items-center rounded-full text-fg-caption transition hover:bg-error-100 hover:text-error-500"
          >
            <TrashIcon className="size-[18px]" />
          </button>
        </div>
      </div>
    </motion.li>
  );
}

/** The slide-out bag, opened from the header or after "Add to bag". */
export function CartDrawer() {
  const open = useCartStore((s) => s.open);
  const setOpen = useCartStore((s) => s.setOpen);
  const cart = useCartDetails();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  return (
    <Sheet
      open={open}
      onClose={close}
      title={
        <span className="flex items-center gap-2">
          Your bag
          {cart.count > 0 && (
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 type-body-sm-medium text-fg-body">{cart.count}</span>
          )}
        </span>
      }
      footer={
        cart.lines.length > 0 && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="type-body-sm text-fg-body">Subtotal</span>
              <span className="type-h4">{formatPrice(cart.subtotal)}</span>
            </div>
            <p className="-mt-2 type-caption text-fg-caption">Delivery and taxes are calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/cart" onClick={close} className={buttonClass({ variant: "outline", size: "lg" })}>
                View bag
              </Link>
              <Button
                size="lg"
                onClick={() => {
                  close();
                  void navigate({ to: "/checkout" });
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
        )
      }
    >
      {cart.lines.length === 0 ? (
        <EmptyState
          icon={<ShoppingBagOpenIcon />}
          title="Your bag is empty"
          description="Good things are waiting. Let’s find something you’ll love."
          action={
            <Link to="/shop" onClick={close} className={buttonClass()}>
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <FreeShippingMeter progress={cart.freeProgress} remaining={cart.freeOver - cart.subtotal} />
          <ul className="flex flex-col gap-5">
            <AnimatePresence initial={false}>
              {cart.lines.map((line) => (
                <CartLineRow key={line.key} line={line} />
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </Sheet>
  );
}
