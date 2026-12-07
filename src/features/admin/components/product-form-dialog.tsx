import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Img } from "@/components/ui/image";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Dialog } from "@/components/ui/overlay";
import { Switch } from "@/components/ui/switch";
import { useCreateProduct, useUpdateProduct } from "@/features/catalog/api/mutations";
import { categoryIds, type Product, productInputSchema, type ProductTag } from "@/features/catalog/api/schemas";
import { categories, tagMeta } from "@/features/catalog/lib/categories";
import { cn } from "@/lib/utils";

type FormValues = {
  name: string;
  brand: string;
  category: Product["category"];
  price: string;
  compareAt: string;
  stock: string;
  image: string;
  description: string;
  active: boolean;
  tags: ProductTag[];
};

const blank: FormValues = {
  name: "",
  brand: "",
  category: "audio",
  price: "",
  compareAt: "",
  stock: "10",
  image: "",
  description: "",
  active: true,
  tags: ["new"],
};

function fromProduct(p: Product): FormValues {
  return {
    name: p.name,
    brand: p.brand,
    category: p.category,
    price: String(p.price),
    compareAt: p.compareAt ? String(p.compareAt) : "",
    stock: String(p.stock),
    image: p.image,
    description: p.description,
    active: p.status === "active",
    tags: p.tags,
  };
}

/** Add a product (no `product`) or edit one. */
export function ProductFormDialog({
  open,
  onClose,
  product,
}: {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}) {
  const [values, setValues] = useState<FormValues>(() => (product ? fromProduct(product) : blank));
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const saving = create.isPending || update.isPending;

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = productInputSchema.safeParse({
      ...values,
      compareAt: values.compareAt === "" ? null : values.compareAt,
      status: values.active ? "active" : "draft",
    });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    const done = { onSuccess: () => { toast.success(product ? "Product updated" : "Product added", { description: parsed.data.name }); onClose(); } };
    if (product) update.mutate({ id: product.id, input: parsed.data }, done);
    else create.mutate(parsed.data, done);
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={product ? "Edit product" : "Add a product"}
      description={product ? "Changes show in the store straight away." : "It’ll appear in the store as soon as it’s active."}
      className="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" loading={saving}>
            {product ? "Save changes" : "Add product"}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-[160px_1fr]">
        {/* Phones: a small thumbnail row, so the fields stay in view. Wider: a tall preview beside them. */}
        <div className="flex items-center gap-4 rounded-2xl bg-surface p-3 md:flex-col md:items-stretch md:gap-2 md:bg-transparent md:p-0">
          <span className="hidden type-body-sm-medium text-fg-heading md:block">Preview</span>
          <Img
            key={values.image}
            src={values.image || undefined}
            alt=""
            className="size-16 shrink-0 rounded-xl md:aspect-[4/5] md:size-auto md:rounded-2xl"
          />
          <div className="min-w-0 md:hidden">
            <p className="truncate type-body-sm-medium text-fg-heading">{values.name || "New product"}</p>
            <p className="type-caption text-fg-caption">Preview updates as you paste an image URL</p>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" error={errors.name} className="sm:col-span-2">
            {(p) => <Input {...p} value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Aura Wireless Headphones" />}
          </Field>
          <Field label="Brand" error={errors.brand}>
            {(p) => <Input {...p} value={values.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Sonique" />}
          </Field>
          <Field label="Category" error={errors.category}>
            {(p) => (
              <Select {...p} value={values.category} onChange={(e) => set("category", e.target.value as Product["category"])}>
                {categoryIds.map((id) => (
                  <option key={id} value={id}>
                    {categories[id].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Price (₦)" error={errors.price}>
            {(p) => <Input {...p} inputMode="numeric" value={values.price} onChange={(e) => set("price", e.target.value.replace(/[^\d]/g, ""))} placeholder="45000" />}
          </Field>
          <Field label="Compare-at price (₦)" error={errors.compareAt} hint="Optional. Shows a strikethrough">
            {(p) => <Input {...p} inputMode="numeric" value={values.compareAt} onChange={(e) => set("compareAt", e.target.value.replace(/[^\d]/g, ""))} placeholder="52000" />}
          </Field>
          <Field label="Stock" error={errors.stock}>
            {(p) => <Input {...p} inputMode="numeric" value={values.stock} onChange={(e) => set("stock", e.target.value.replace(/[^\d]/g, ""))} />}
          </Field>
          <Field label="Image URL" error={errors.image}>
            {(p) => <Input {...p} type="url" value={values.image} onChange={(e) => set("image", e.target.value)} placeholder="https://…" />}
          </Field>
        </div>
        <Field label="Description" error={errors.description} className="md:col-span-2">
          {(p) => <Textarea {...p} value={values.description} onChange={(e) => set("description", e.target.value)} placeholder="What makes it special?" />}
        </Field>
        <div className="flex flex-col gap-3 md:col-span-2">
          <span className="type-body-sm-medium text-fg-heading">Labels</span>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(tagMeta) as ProductTag[]).map((tag) => {
              const on = values.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set("tags", on ? values.tags.filter((t) => t !== tag) : [...values.tags, tag])}
                  className={cn(
                    "h-9 rounded-full px-4 type-caption transition active:scale-95",
                    on ? "bg-ink text-white" : "bg-surface-2 text-fg-body hover:bg-line",
                  )}
                >
                  {tagMeta[tag].label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-surface p-4 md:col-span-2">
          <div>
            <p className="type-body-sm-medium text-fg-heading">Visible in store</p>
            <p className="type-caption text-fg-caption">Drafts are hidden from shoppers.</p>
          </div>
          <Switch label="Visible in store" checked={values.active} onCheckedChange={(v) => set("active", v)} />
        </div>
      </form>
    </Dialog>
  );
}
