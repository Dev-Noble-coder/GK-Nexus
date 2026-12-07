import { ArrowLeftIcon, ShieldCheckIcon, StorefrontIcon } from "@phosphor-icons/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Img } from "@/components/ui/image";
import { Field, Input, PasswordInput } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { photo } from "@/mocks/seed";
import { type Role, useAuthStore } from "@/stores/auth-store";

const schema = z.object({
  name: z.string().trim().min(2, "Tell us your name"),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});

type Mode = "signin" | "signup";

const demo: Record<Role, { name: string; email: string }> = {
  customer: { name: "Adaeze Okafor", email: "adaeze.okafor@mail.com" },
  admin: { name: "Gbenga Obe", email: "admin@gknexus.store" },
};

/**
 * Demo auth: any email and password work. An email starting with `admin@` signs in as an admin;
 * the demo buttons fill both roles in one click.
 */
export function LoginPage({ redirect, initialMode = "signin" }: { redirect?: string; initialMode?: Mode }) {
  const logIn = useAuthStore((s) => s.logIn);
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof values, string>>>({});
  const [loading, setLoading] = useState<Role | "form" | null>(null);

  function finish(user: { name: string; email: string }, role: Role) {
    logIn({ ...user, role });
    toast.success(`Welcome${mode === "signup" ? "" : " back"}, ${user.name.split(" ")[0]}!`);
    void navigate({ to: redirect ?? (role === "admin" ? "/admin" : "/") });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = schema.safeParse(mode === "signin" ? { ...values, name: values.name || "Shopper" } : values);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setLoading("form");
    const email = parsed.data.email.toLowerCase();
    const role: Role = email.startsWith("admin@") ? "admin" : "customer";
    const name =
      mode === "signup"
        ? parsed.data.name
        : email
            .split("@")[0]!
            .split(/[._-]/)
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
    setTimeout(() => finish({ name, email }, role), 600);
  }

  function demoLogin(role: Role) {
    setLoading(role);
    setTimeout(() => finish(demo[role], role), 500);
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <Link to="/" className="flex items-center gap-1.5 type-body-sm-medium text-fg-body hover:text-fg-heading">
            <ArrowLeftIcon className="size-4" /> Back to store
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-12">
          <div className="flex flex-col gap-3">
            <AnimatePresence mode="wait">
              <motion.h1
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="type-h1"
              >
                {mode === "signin" ? "Welcome back." : "Join GK Nexus."}
              </motion.h1>
            </AnimatePresence>
            <p className="type-body text-fg-caption">
              {mode === "signin" ? "Sign in to track orders and check out faster." : "Create an account for faster checkout and member drops."}
            </p>
          </div>

          <Segmented
            value={mode}
            onChange={(m) => {
              setMode(m);
              setErrors({});
            }}
            options={[
              { value: "signin", label: "Sign in" },
              { value: "signup", label: "Create account" },
            ]}
            className="w-full [&>button]:flex-1"
          />

          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <Field label="Full name" error={errors.name}>
                    {(p) => <Input {...p} autoComplete="name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} placeholder="Adaeze Okafor" />}
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>
            <Field label="Email" error={errors.email} hint={mode === "signin" ? "Tip: an email starting with admin@ opens the admin." : undefined}>
              {(p) => <Input {...p} type="email" autoComplete="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="you@email.com" />}
            </Field>
            <Field label="Password" error={errors.password}>
              {(p) => (
                <PasswordInput
                  {...p}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={values.password}
                  onChange={(e) => setValues({ ...values, password: e.target.value })}
                  placeholder="••••••••"
                />
              )}
            </Field>
            <Button type="submit" size="lg" loading={loading === "form"}>
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="flex items-center gap-4 type-caption text-fg-caption">
            <span className="h-px flex-1 bg-line" /> or try the demo <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" size="lg" loading={loading === "customer"} onClick={() => demoLogin("customer")}>
              <StorefrontIcon /> Shopper
            </Button>
            <Button variant="accent" size="lg" loading={loading === "admin"} onClick={() => demoLogin("admin")}>
              <ShieldCheckIcon /> Admin
            </Button>
          </div>
        </div>
      </div>

      <div className="relative hidden p-3 lg:block">
        <div className="relative size-full overflow-hidden rounded-3xl">
          <Img src={photo("1441986300917-64674bd600d8", 1400)} alt="" className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-10 bottom-10 flex flex-col gap-4"
          >
            <p className="type-h2 max-w-md text-white">“The easiest online shopping I’ve done in Lagos. Delivered next day.”</p>
            <p className="type-body-sm text-white/70">Funmi A. · Verified buyer</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
