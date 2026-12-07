import { ArrowCounterClockwiseIcon, FloppyDiskIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/overlay";
import { Switch } from "@/components/ui/switch";
import { formatPrice } from "@/lib/format";
import { settingsQuery, useResetDemoData, useUpdateSettings } from "../api/queries";
import { type Settings, settingsSchema } from "../api/schemas";

function SettingsForm({ initial }: { initial: Settings }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof Settings, string>>>({});
  const save = useUpdateSettings();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = settingsSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    save.mutate(parsed.data, { onSuccess: () => toast.success("Settings saved") });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 xl:grid-cols-2">
      <Panel title="Store details">
        <div className="grid gap-5">
          <Field label="Store name" error={errors.storeName}>
            {(p) => <Input {...p} value={values.storeName} onChange={(e) => set("storeName", e.target.value)} />}
          </Field>
          <Field label="Support email" error={errors.supportEmail}>
            {(p) => <Input {...p} type="email" value={values.supportEmail} onChange={(e) => set("supportEmail", e.target.value)} />}
          </Field>
          <Field
            label="Announcement bar"
            error={errors.announcement}
            hint={`${values.announcement.length}/90 · Scrolls across the top of the store. Leave empty to hide it.`}
          >
            {(p) => <Input {...p} value={values.announcement} onChange={(e) => set("announcement", e.target.value)} />}
          </Field>
        </div>
      </Panel>
      <Panel title="Delivery">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Flat delivery fee (₦)" error={errors.flatShipping}>
            {(p) => <Input {...p} inputMode="numeric" value={values.flatShipping} onChange={(e) => set("flatShipping", Number(e.target.value.replace(/\D/g, "")))} />}
          </Field>
          <Field label="Free delivery over (₦)" error={errors.freeShippingOver}>
            {(p) => <Input {...p} inputMode="numeric" value={values.freeShippingOver} onChange={(e) => set("freeShippingOver", Number(e.target.value.replace(/\D/g, "")))} />}
          </Field>
        </div>
        <p className="rounded-2xl bg-lime-soft p-4 type-body-sm text-fg-heading">
          Shoppers pay {formatPrice(values.flatShipping)} for delivery, or nothing once their bag reaches{" "}
          {formatPrice(values.freeShippingOver)}.
        </p>
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-surface p-4">
          <div>
            <p className="type-body-sm-medium text-fg-heading">Holiday mode</p>
            <p className="type-caption text-fg-caption">Pause new orders while you’re away.</p>
          </div>
          <Switch label="Holiday mode" checked={values.maintenance} onCheckedChange={(v) => set("maintenance", v)} />
        </div>
      </Panel>
      <div className="flex justify-end gap-3 max-sm:[&>*]:flex-1 xl:col-span-2">
        <Button variant="outline" disabled={!dirty} onClick={() => setValues(initial)}>
          Discard
        </Button>
        <Button type="submit" disabled={!dirty} loading={save.isPending}>
          <FloppyDiskIcon /> Save changes
        </Button>
      </div>
    </form>
  );
}

export function AdminSettings() {
  const { data } = useQuery(settingsQuery());
  const reset = useResetDemoData();
  const [confirm, setConfirm] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" description="How your store looks and delivers." />
      {data ? <SettingsForm key={JSON.stringify(data)} initial={data} /> : <div className="skeleton h-96 rounded-3xl" />}
      <Panel title="Demo data">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-lg type-body-sm text-fg-body">
            Everything here is stored in this browser. Reset to bring back the original products, orders and customers.
          </p>
          <Button variant="outline" onClick={() => setConfirm(true)}>
            <ArrowCounterClockwiseIcon /> Reset demo data
          </Button>
        </div>
      </Panel>
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset all demo data?"
        description="Products, orders, customers and settings go back to how they started. This can’t be undone."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={reset.isPending}
              onClick={() =>
                reset.mutate(undefined, {
                  onSuccess: () => {
                    setConfirm(false);
                    toast.success("Demo data reset");
                  },
                })
              }
            >
              Reset
            </Button>
          </>
        }
      />
    </div>
  );
}
