import { ArrowRightIcon, LockSimpleIcon, ShoppingBagOpenIcon, TagIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatPrice } from "@/lib/format";
import { useCartDetails } from "../lib/use-cart-details";
import { CartLineRow, FreeShippingMeter } from "./cart-drawer";

export function OrderSummaryRows({ subtotal, savings, shipping, total }: {
  subtotal: number;
  savings: number;
  shipping: number;
  total: number;
}) {
  return (
    <dl className="flex flex-col gap-3 type-body-sm">
      <div className="flex justify-between">
        <dt className="text-fg-body">Subtotal</dt>
        <dd className="text-fg-heading tabular-nums">{formatPrice(subtotal)}</dd>
      </div>
      {savings > 0 && (
        <div className="flex justify-between text-success-700">
          <dt className="flex items-center gap-1.5">
            <TagIcon className="size-4" /> You save
          </dt>
          <dd className="tabular-nums">−{formatPrice(savings)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-fg-body">Delivery</dt>
        <dd className="text-fg-heading tabular-nums">{shipping === 0 ? <span className="text-success-700">Free</span> : formatPrice(shipping)}</dd>
      </div>
      <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
        <dt className="type-body-sm-medium text-fg-heading">Total</dt>
        <dd className="type-h3 tabular-nums">{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}

export function CartPage() {
  const cart = useCartDetails();

  if (!cart.isPending && cart.lines.length === 0) {
    return (
      <EmptyState
        className="py-28"
        icon={<ShoppingBagOpenIcon />}
        title="Your bag is empty"
        description="Looks like you haven’t added anything yet. Our bestsellers are a great place to start."
        action={
          <Link to="/shop" search={{ tag: "bestseller" }} className={buttonClass()}>
            Shop bestsellers
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto grid max-w-[1400px] items-start gap-10 px-4 pt-6 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-10">
      <div className="flex flex-col gap-8">
        <h1 className="type-h1">Your bag</h1>
        <FreeShippingMeter progress={cart.freeProgress} remaining={cart.freeOver - cart.subtotal} />
        <ul className="flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-card sm:p-8">
          <AnimatePresence initial={false}>
            {cart.lines.map((line) => (
              <CartLineRow key={line.key} line={line} />
            ))}
          </AnimatePresence>
        </ul>
      </div>
      <aside className="flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-card sm:p-8 lg:sticky lg:top-28 lg:mt-[4.5rem]">
        <h2 className="type-h4">Order summary</h2>
        <OrderSummaryRows {...cart} />
        <Link to="/checkout" className={buttonClass({ size: "lg", className: "group w-full" })}>
          Checkout
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" weight="bold" />
        </Link>
        <p className="flex items-center justify-center gap-1.5 type-caption text-fg-caption">
          <LockSimpleIcon className="size-4" /> Secure checkout. Pay on delivery available
        </p>
      </aside>
    </div>
  );
}
