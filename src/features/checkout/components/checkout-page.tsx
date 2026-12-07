import {
  BankIcon,
  CheckIcon,
  CreditCardIcon,
  HandCoinsIcon,
  LockSimpleIcon,
  ShoppingBagOpenIcon,
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Img } from "@/components/ui/image";
import { Field, Input, Select } from "@/components/ui/input";
import { OrderSummaryRows } from "@/features/cart/components/cart-page";
import { useCartDetails } from "@/features/cart/lib/use-cart-details";
import { usePlaceOrder } from "@/features/orders/api/mutations";
import type { Order } from "@/features/orders/api/schemas";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";

const states = ["Lagos", "Abuja (FCT)", "Rivers", "Oyo", "Kano", "Enugu", "Kaduna", "Ogun", "Anambra", "Delta", "Edo", "Other"];

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(/^\+?[\d\s-]{10,16}$/, "Enter a valid phone number"),
  street: z.string().trim().min(4, "Enter your street address"),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().min(1, "Choose a state"),
  payment: z.enum(["card", "transfer", "delivery"]),
});
type CheckoutValues = z.infer<typeof checkoutSchema>;
type Errors = Partial<Record<keyof CheckoutValues, string>>;

const payments = [
  { id: "card", label: "Card", note: "Visa, Mastercard, Verve", icon: CreditCardIcon },
  { id: "transfer", label: "Bank transfer", note: "Pay to a one-time account", icon: BankIcon },
  { id: "delivery", label: "Pay on delivery", note: "Cash or POS at your door", icon: HandCoinsIcon },
] as const;

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-card sm:p-8">
      <h2 className="flex items-center gap-3 type-h4">
        <span className="grid size-8 place-items-center rounded-full bg-ink type-body-sm-medium text-lime">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Success({ order }: { order: Order }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-8 px-4 py-20 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="relative grid size-28 place-items-center rounded-full bg-lime"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <motion.span
            key={i}
            className="absolute size-2.5 rounded-full"
            style={{ background: ["var(--violet)", "var(--ink)", "var(--warning-500)"][i % 3] }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{
              x: Math.cos((i / 12) * Math.PI * 2) * 110,
              y: Math.sin((i / 12) * Math.PI * 2) * 110,
              opacity: 0,
              scale: 0.4,
            }}
            transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
          />
        ))}
        <svg viewBox="0 0 52 52" className="size-14">
          <motion.path
            d="M14 27l8 8 16-17"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          />
        </svg>
      </motion.div>
      <div className="flex flex-col gap-3">
        <h1 className="type-h1">Thank you, {order.customer.name.split(" ")[0]}!</h1>
        <p className="type-body text-fg-body">
          Order <strong className="text-fg-heading">{order.number}</strong> is confirmed. We’ve sent the details to{" "}
          {order.customer.email}, and we’ll let you know the moment it ships.
        </p>
      </div>
      <div className="flex w-full flex-col gap-3 rounded-3xl bg-card p-6 text-left shadow-card">
        {order.items.map((item) => (
          <div key={item.productId + item.size} className="flex items-center gap-3">
            <Img src={item.image} alt="" className="size-14 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate type-body-sm-medium text-fg-heading">{item.name}</p>
              <p className="type-caption text-fg-caption">Qty {item.qty}</p>
            </div>
            <span className="type-price">{formatPrice(item.price * item.qty)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-line pt-4">
          <span className="type-body-sm-medium text-fg-heading">Total paid</span>
          <span className="type-h4">{formatPrice(order.total)}</span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/account" className={buttonClass()}>
          Track my order
        </Link>
        <Link to="/shop" className={buttonClass({ variant: "outline" })}>
          Keep shopping
        </Link>
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const user = useAuthStore((s) => s.user);
  const cart = useCartDetails();
  const clear = useCartStore((s) => s.clear);
  const placeOrder = usePlaceOrder();
  const [placed, setPlaced] = useState<Order | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [values, setValues] = useState<CheckoutValues>({
    fullName: user?.name ?? "",
    email: user?.email ?? "",
    phone: "",
    street: "",
    city: "",
    state: "Lagos",
    payment: "card",
  });

  const set = <K extends keyof CheckoutValues>(key: K, value: CheckoutValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  if (placed) return <Success order={placed} />;

  if (!cart.isPending && cart.lines.length === 0) {
    return (
      <EmptyState
        className="py-28"
        icon={<ShoppingBagOpenIcon />}
        title="Nothing to check out yet"
        description="Add a few things to your bag and come back."
        action={
          <Link to="/shop" className={buttonClass()}>
            Go shopping
          </Link>
        }
      />
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = checkoutSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof CheckoutValues] ??= issue.message;
      setErrors(next);
      toast.error("A few details need a look");
      return;
    }
    const v = parsed.data;
    placeOrder.mutate(
      {
        customer: { name: v.fullName, email: v.email.toLowerCase() },
        items: cart.lines.map((l) => ({
          productId: l.productId,
          name: l.product.name,
          image: l.product.image,
          price: l.product.price,
          qty: l.qty,
          color: l.color,
          size: l.size,
        })),
        subtotal: cart.subtotal,
        shipping: cart.shipping,
        total: cart.total,
        payment: v.payment,
        address: { fullName: v.fullName, phone: v.phone, street: v.street, city: v.city, state: v.state },
      },
      {
        onSuccess: (order) => {
          clear();
          setPlaced(order);
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onError: () => toast.error("We couldn’t place your order. Please try again."),
      },
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="mx-auto grid max-w-[1400px] items-start gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[1fr_440px] lg:gap-10 lg:px-10"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="type-h1">Checkout</h1>
          {!user && (
            <p className="type-body-sm text-fg-caption">
              Have an account?{" "}
              <Link to="/login" search={{ redirect: "/checkout" }} className="text-violet underline-offset-4 hover:underline">
                Sign in
              </Link>{" "}
              for faster checkout.
            </p>
          )}
        </div>

        <Step n={1} title="Contact">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" error={errors.fullName} className="sm:col-span-2">
              {(p) => <Input {...p} autoComplete="name" value={values.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Adaeze Okafor" />}
            </Field>
            <Field label="Email" error={errors.email}>
              {(p) => <Input {...p} type="email" autoComplete="email" value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="you@email.com" />}
            </Field>
            <Field label="Phone" error={errors.phone}>
              {(p) => <Input {...p} type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234 801 234 5678" />}
            </Field>
          </div>
        </Step>

        <Step n={2} title="Delivery address">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Street address" error={errors.street} className="sm:col-span-2">
              {(p) => <Input {...p} autoComplete="street-address" value={values.street} onChange={(e) => set("street", e.target.value)} placeholder="12 Allen Avenue, Ikeja" />}
            </Field>
            <Field label="City" error={errors.city}>
              {(p) => <Input {...p} autoComplete="address-level2" value={values.city} onChange={(e) => set("city", e.target.value)} placeholder="Lagos" />}
            </Field>
            <Field label="State" error={errors.state}>
              {(p) => (
                <Select {...p} value={values.state} onChange={(e) => set("state", e.target.value)}>
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
        </Step>

        <Step n={3} title="Payment">
          <div role="radiogroup" aria-label="Payment method" className="grid gap-3 sm:grid-cols-3">
            {payments.map((p) => {
              const active = values.payment === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set("payment", p.id)}
                  className={cn(
                    "relative flex flex-col items-start gap-3 rounded-2xl p-4 text-left ring-1 transition-[box-shadow,background-color] duration-300",
                    active ? "bg-surface ring-2 ring-ink" : "ring-line hover:ring-divider",
                  )}
                >
                  <p.icon className="size-7 text-fg-heading" />
                  <div>
                    <p className="type-body-sm-medium text-fg-heading">{p.label}</p>
                    <p className="type-caption text-fg-caption">{p.note}</p>
                  </div>
                  <AnimatePresence>
                    {active && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 20 }}
                        className="absolute top-3 right-3 grid size-6 place-items-center rounded-full bg-ink text-lime"
                      >
                        <CheckIcon className="size-3.5" weight="bold" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
          <p className="flex items-center gap-2 rounded-2xl bg-surface-2 p-4 type-caption text-fg-body">
            <LockSimpleIcon className="size-4 shrink-0" />
            This is a demo store: no real payment is taken. Your order is saved so you can track it and manage it from the admin.
          </p>
        </Step>
      </div>

      <aside className="flex flex-col gap-6 rounded-3xl bg-card p-6 shadow-card sm:p-8 lg:sticky lg:top-28 lg:mt-[4.5rem]">
        <h2 className="type-h4">In your bag ({cart.count})</h2>
        <ul className="flex max-h-72 flex-col gap-4 overflow-y-auto pr-1">
          {cart.lines.map((line) => (
            <li key={line.key} className="flex items-center gap-3">
              <span className="relative">
                <Img src={line.product.image} alt="" className="size-16 rounded-xl" />
                <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink type-caption text-white">
                  {line.qty}
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate type-body-sm-medium text-fg-heading">{line.product.name}</p>
                <p className="type-caption text-fg-caption">{[line.color, line.size].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="type-price">{formatPrice(line.product.price * line.qty)}</span>
            </li>
          ))}
        </ul>
        <OrderSummaryRows {...cart} />
        <Button type="submit" size="lg" className="w-full" loading={placeOrder.isPending}>
          <LockSimpleIcon /> Place order · {formatPrice(cart.total)}
        </Button>
      </aside>
    </form>
  );
}
