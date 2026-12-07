import {
  ArrowSquareOutIcon,
  DotsThreeIcon,
  PackageIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, SearchField } from "@/components/dashboard/data-table";
import { PageHeader, Panel } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Img } from "@/components/ui/image";
import { Select } from "@/components/ui/input";
import { Menu, MenuItem } from "@/components/ui/menu";
import { Dialog } from "@/components/ui/overlay";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { useDeleteProduct, useUpdateProduct } from "@/features/catalog/api/mutations";
import { productsQuery } from "@/features/catalog/api/queries";
import { type Category, categoryIds, type Product } from "@/features/catalog/api/schemas";
import { categories } from "@/features/catalog/lib/categories";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductFormDialog } from "./product-form-dialog";

type StatusFilter = "all" | "active" | "draft" | "low";

function StockMeter({ stock }: { stock: number }) {
  const tone = stock === 0 ? "bg-error-500" : stock < 10 ? "bg-warning-500" : "bg-success-500";
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-2">
        <div className={cn("h-full rounded-full transition-[width] duration-700", tone)} style={{ width: `${Math.min(100, (stock / 60) * 100)}%` }} />
      </div>
      <span className={cn("type-caption tabular-nums", stock < 10 ? "text-warning-700" : "text-fg-body")}>{stock}</span>
    </div>
  );
}

export function AdminProducts({ editId }: { editId?: string }) {
  const { data: products, isPending } = useQuery(productsQuery());
  const update = useUpdateProduct();
  const remove = useDeleteProduct();
  const navigate = useNavigate({ from: "/admin/products" });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const editing = editId ? (products?.find((p) => p.id === editId) ?? null) : null;
  const all = products ?? [];
  const q = query.toLowerCase();
  const rows = all.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      (status === "all" || (status === "low" ? p.stock < 10 : p.status === status)) &&
      (!q || `${p.name} ${p.brand}`.toLowerCase().includes(q)),
  );

  const liveSwitch = (p: Product) => (
    <Switch
      label={`${p.name} visible in store`}
      checked={p.status === "active"}
      onCheckedChange={(on) =>
        update.mutate(
          { id: p.id, input: { status: on ? "active" : "draft" } },
          { onSuccess: () => toast(on ? "Product is live" : "Moved to drafts", { description: p.name }) },
        )
      }
    />
  );

  const actionsMenu = (p: Product) => (
    <Menu
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label={`Actions for ${p.name}`}
          className="grid size-9 place-items-center rounded-full transition hover:bg-surface-2"
        >
          <DotsThreeIcon className="size-5" weight="bold" />
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuItem icon={<PencilSimpleIcon />} onClick={() => { close(); void navigate({ search: { edit: p.id } }); }}>
            Edit
          </MenuItem>
          <MenuItem icon={<ArrowSquareOutIcon />} onClick={() => { close(); window.open(`/products/${p.slug}`, "_blank"); }}>
            View in store
          </MenuItem>
          <MenuItem tone="danger" icon={<TrashIcon />} onClick={() => { close(); setDeleting(p); }}>
            Delete
          </MenuItem>
        </>
      )}
    </Menu>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Products"
        description={`${all.length} products in your catalogue`}
        actions={
          <Button onClick={() => setAdding(true)}>
            <PlusIcon weight="bold" /> Add product
          </Button>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            size="sm"
            className="w-full sm:w-auto"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All", count: all.length },
              { value: "active", label: "Active", count: all.filter((p) => p.status === "active").length },
              { value: "draft", label: "Drafts", count: all.filter((p) => p.status === "draft").length },
              { value: "low", label: "Low stock", count: all.filter((p) => p.stock < 10).length },
            ]}
          />
          <div className="grid w-full gap-2 sm:ml-auto sm:flex sm:w-auto">
            <Select value={category} onChange={(e) => setCategory(e.target.value as Category | "all")} className="h-10 w-full rounded-full sm:w-auto">
              <option value="all">All categories</option>
              {categoryIds.map((id) => (
                <option key={id} value={id}>
                  {categories[id].label}
                </option>
              ))}
            </Select>
            <SearchField value={query} onChange={setQuery} placeholder="Search products" className="w-full sm:w-64" />
          </div>
        </div>

        <DataTable
          loading={isPending}
          rows={rows}
          rowKey={(p) => p.id}
          mobile={(p) => (
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => void navigate({ search: { edit: p.id } })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <Img src={p.image} alt="" className="size-14 shrink-0 rounded-xl" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate type-body-sm-medium text-fg-heading">{p.name}</span>
                  <span className="flex items-center gap-2">
                    <span className="type-price">{formatPrice(p.price)}</span>
                    <span className="type-caption text-fg-caption">· {categories[p.category].label}</span>
                  </span>
                  <StockMeter stock={p.stock} />
                </span>
              </button>
              <div className="flex shrink-0 flex-col items-end gap-2">
                {actionsMenu(p)}
                {liveSwitch(p)}
              </div>
            </div>
          )}
          empty={
            <EmptyState
              icon={<PackageIcon />}
              title="No products match"
              description="Try another search or filter, or add a new product."
              action={<Button onClick={() => setAdding(true)}>Add product</Button>}
            />
          }
          columns={[
            {
              key: "product",
              header: "Product",
              cell: (p) => (
                <button
                  type="button"
                  onClick={() => void navigate({ search: { edit: p.id } })}
                  className="group flex items-center gap-3 text-left"
                >
                  <Img src={p.image} alt="" className="size-12 shrink-0 rounded-xl" imgClassName="transition-transform duration-500 group-hover:scale-110" />
                  <span className="min-w-0">
                    <span className="block max-w-56 truncate type-body-sm-medium text-fg-heading group-hover:text-violet">{p.name}</span>
                    <span className="block type-caption text-fg-caption">{p.brand}</span>
                  </span>
                </button>
              ),
            },
            { key: "category", header: "Category", cell: (p) => <Badge>{categories[p.category].label}</Badge> },
            {
              key: "price",
              header: "Price",
              cell: (p) => (
                <span className="flex flex-col">
                  <span className="type-price">{formatPrice(p.price)}</span>
                  {p.compareAt && <span className="type-caption text-fg-caption line-through">{formatPrice(p.compareAt)}</span>}
                </span>
              ),
            },
            { key: "stock", header: "Stock", cell: (p) => <StockMeter stock={p.stock} /> },
            { key: "sold", header: "Sold", cell: (p) => <span className="tabular-nums">{p.sold.toLocaleString()}</span> },
            {
              key: "status",
              header: "Live",
              cell: liveSwitch,
            },
            {
              key: "actions",
              header: <span className="sr-only">Actions</span>,
              className: "w-12 text-right",
              cell: actionsMenu,
            },
          ]}
        />
      </Panel>

      {adding && <ProductFormDialog open onClose={() => setAdding(false)} />}
      {editing && (
        <ProductFormDialog
          key={editing.id}
          open
          product={editing}
          onClose={() => void navigate({ search: {} })}
        />
      )}
      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete this product?"
        description={`“${deleting?.name}” will be removed from the store. Past orders keep their copy.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              loading={remove.isPending}
              onClick={() =>
                deleting &&
                remove.mutate(deleting.id, {
                  onSuccess: () => {
                    toast.success("Product deleted", { description: deleting.name });
                    setDeleting(null);
                  },
                })
              }
            >
              <TrashIcon /> Delete
            </Button>
          </>
        }
      />
    </div>
  );
}
