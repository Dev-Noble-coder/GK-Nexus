import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
};

/**
 * A dashboard table: rows fade in, hover highlights, optional row click, skeleton rows while
 * loading, `empty` when there is nothing, and simple pagination. Give `mobile` a card for one row
 * and phones get a stacked card list instead of a table they'd have to scroll sideways.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  empty,
  onRowClick,
  pageSize = 10,
  mobile,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  empty?: ReactNode;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  /** One row as a card, for screens under 1280px (phones, tablets and the admin with its sidebar on small laptops). */
  mobile?: (row: T) => ReactNode;
}) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = rows.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <div className="flex flex-col">
      {mobile && (
        <ul className="-mx-5 flex flex-col divide-y divide-line border-y border-line sm:-mx-6 xl:hidden">
          {loading
            ? Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-4">
                  <div className="skeleton size-12 shrink-0 rounded-xl" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="skeleton h-4 w-2/3" />
                    <div className="skeleton h-3 w-1/3" />
                  </div>
                </li>
              ))
            : visible.map((row, i) => (
                <motion.li
                  key={rowKey(row)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.025, duration: 0.3 }}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn("px-5 py-4 transition-colors active:bg-surface sm:px-6", onRowClick && "cursor-pointer")}
                >
                  {mobile(row)}
                </motion.li>
              ))}
        </ul>
      )}
      <div className={cn("-mx-5 overflow-x-auto sm:-mx-6", mobile && "hidden xl:block")}>
        <table className="w-full min-w-[720px] border-collapse">
          <thead>
            <tr className="border-y border-line bg-surface">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn("px-3 py-3 text-left type-label text-fg-caption first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6", col.className)}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 6 }, (_, i) => (
                  <tr key={i} className="border-b border-line">
                    {columns.map((col) => (
                      <td key={col.key} className="px-3 py-4 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6">
                        <div className="skeleton h-4 w-full max-w-32" />
                      </td>
                    ))}
                  </tr>
                ))
              : visible.map((row, i) => (
                  <motion.tr
                    key={rowKey(row)}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.025, duration: 0.3 }}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "border-b border-line transition-colors last:border-0 hover:bg-surface",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn("px-3 py-3.5 type-body-sm text-fg-body first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6", col.className)}
                      >
                        {col.cell(row)}
                      </td>
                    ))}
                  </motion.tr>
                ))}
          </tbody>
        </table>
      </div>
      {!loading && rows.length === 0 && empty}
      {!loading && rows.length > pageSize && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <p className="type-caption text-fg-caption">
            Showing {current * pageSize + 1}–{Math.min(rows.length, (current + 1) * pageSize)} of {rows.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
              className="grid size-9 place-items-center rounded-full ring-1 ring-line transition hover:bg-surface-2 disabled:opacity-40"
            >
              <CaretLeftIcon className="size-4" />
            </button>
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                aria-current={i === current ? "page" : undefined}
                className={cn(
                  "hidden size-9 place-items-center rounded-full type-caption transition sm:grid",
                  i === current ? "bg-ink text-white" : "hover:bg-surface-2",
                )}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={current >= pages - 1}
              onClick={() => setPage(current + 1)}
              className="grid size-9 place-items-center rounded-full ring-1 ring-line transition hover:bg-surface-2 disabled:opacity-40"
            >
              <CaretRightIcon className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** A search field for dashboard toolbars. */
export function SearchField({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <label className={cn("relative block", className)}>
      <span className="sr-only">{placeholder}</span>
      <svg viewBox="0 0 256 256" className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 fill-fg-caption">
        <path d="M229.66 218.34l-50.07-50.06a88.11 88.11 0 1 0-11.31 11.31l50.06 50.07a8 8 0 0 0 11.32-11.32ZM40 112a72 72 0 1 1 72 72 72.08 72.08 0 0 1-72-72Z" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full bg-surface-2 pr-4 pl-10 type-body-sm text-fg-heading transition placeholder:text-fg-caption focus:bg-card focus:ring-2 focus:ring-ink focus:outline-none"
      />
    </label>
  );
}
