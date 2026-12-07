import { createFileRoute } from "@tanstack/react-router";
import { AdminCustomers } from "@/features/admin/components/admin-customers";

export const Route = createFileRoute("/admin/_dashboard/customers")({ component: AdminCustomers });
