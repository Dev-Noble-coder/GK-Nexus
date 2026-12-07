import { CrownSimpleIcon, ProhibitIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, SearchField } from "@/components/dashboard/data-table";
import { PageHeader, Panel } from "@/components/dashboard/dashboard-shell";
import { CountUp, StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useSetCustomerStatus } from "@/features/customers/api/mutations";
import { customersQuery } from "@/features/customers/api/queries";
import type { Customer } from "@/features/customers/api/schemas";
import { formatCompactPrice, formatDate, formatPrice, initials, timeAgo } from "@/lib/format";

const statusTone = { active: "success", vip: "lime", blocked: "error" } as const;
const statusLabel = { active: "Active", vip: "VIP", blocked: "Blocked" } as const;
const avatarTones = ["bg-violet-soft text-violet", "bg-lime-soft text-ink", "bg-info-100 text-info-700", "bg-warning-100 text-warning-700"];

export function AdminCustomers() {
  const { data, isPending } = useQuery(customersQuery());
  const setStatus = useSetCustomerStatus();
  const [query, setQuery] = useState("");
  const all = data ?? [];
  const q = query.toLowerCase();
  const rows = all
    .filter((c) => !q || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(q))
    .toSorted((a, b) => b.spent - a.spent);
  const lifetime = all.reduce((s, c) => s + c.spent, 0);

  function toggleBlock(c: Customer) {
    const next = c.status === "blocked" ? "active" : "blocked";
    setStatus.mutate(
      { id: c.id, status: next },
      { onSuccess: () => toast(next === "blocked" ? "Customer blocked" : "Customer unblocked", { description: c.name }) },
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Customers" description="Everyone who has shopped with you." />
      <StatGrid className="sm:grid-cols-3 xl:grid-cols-3">
        <StatCard icon={<UsersThreeIcon />} label="Customers" value={<CountUp value={all.length} format={String} />} note="all time" />
        <StatCard icon={<CrownSimpleIcon />} label="VIPs" value={<CountUp value={all.filter((c) => c.status === "vip").length} format={String} />} note="spent over ₦900k" />
        <StatCard icon={<UsersThreeIcon />} label="Lifetime value"
          className="col-span-2 sm:col-span-1" value={<CountUp value={lifetime} format={formatCompactPrice} />} note="across all customers" />
      </StatGrid>
      <Panel>
        <SearchField value={query} onChange={setQuery} placeholder="Search name, email or city" className="w-full sm:w-80" />
        <DataTable
          loading={isPending}
          rows={rows}
          rowKey={(c) => c.id}
          mobile={(c) => (
            <div className="flex items-center gap-3">
              <span className={`grid size-11 shrink-0 place-items-center rounded-full type-caption ${avatarTones[c.name.length % avatarTones.length]}`}>
                {initials(c.name)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-2">
                  <span className="truncate type-body-sm-medium text-fg-heading">{c.name}</span>
                  <Badge tone={statusTone[c.status]}>{statusLabel[c.status]}</Badge>
                </span>
                <span className="truncate type-caption text-fg-caption">{c.email}</span>
                <span className="type-caption text-fg-body">
                  {c.orders} orders · <span className="type-price text-fg-heading">{formatPrice(c.spent)}</span> · {c.city}
                </span>
              </div>
              <Button
                size="icon-sm"
                variant={c.status === "blocked" ? "soft" : "ghost"}
                aria-label={c.status === "blocked" ? `Unblock ${c.name}` : `Block ${c.name}`}
                onClick={() => toggleBlock(c)}
                className={c.status === "blocked" ? "text-error-500" : "hover:bg-error-100 hover:text-error-500"}
              >
                <ProhibitIcon />
              </Button>
            </div>
          )}
          empty={<EmptyState icon={<UsersThreeIcon />} title="No customers found" />}
          columns={[
            {
              key: "name",
              header: "Customer",
              cell: (c) => (
                <span className="flex items-center gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full type-caption ${avatarTones[c.name.length % avatarTones.length]}`}>
                    {initials(c.name)}
                  </span>
                  <span className="flex flex-col">
                    <span className="type-body-sm-medium text-fg-heading">{c.name}</span>
                    <span className="type-caption text-fg-caption">{c.email}</span>
                  </span>
                </span>
              ),
            },
            { key: "city", header: "City", cell: (c) => c.city },
            { key: "orders", header: "Orders", cell: (c) => <span className="tabular-nums">{c.orders}</span> },
            { key: "spent", header: "Spent", cell: (c) => <span className="type-price">{formatPrice(c.spent)}</span> },
            { key: "last", header: "Last order", cell: (c) => (c.lastOrderAt ? timeAgo(c.lastOrderAt) : "–") },
            { key: "joined", header: "Joined", cell: (c) => formatDate(c.joinedAt) },
            { key: "status", header: "Status", cell: (c) => <Badge tone={statusTone[c.status]}>{statusLabel[c.status]}</Badge> },
            {
              key: "actions",
              header: <span className="sr-only">Actions</span>,
              className: "text-right",
              cell: (c) => (
                <Button
                  size="sm"
                  variant={c.status === "blocked" ? "soft" : "ghost"}
                  onClick={() => toggleBlock(c)}
                  className={c.status === "blocked" ? "" : "hover:bg-error-100 hover:text-error-500"}
                >
                  <ProhibitIcon /> {c.status === "blocked" ? "Unblock" : "Block"}
                </Button>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
