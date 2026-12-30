import type { ICustomerService } from "@fundusstack/platform-sdk";
import { Code, type IDataTableColumn, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { CustomerServiceManifestState } from "../components/CustomerServiceManifestState.tsx";
import { CustomerServiceStatusBadge } from "../components/CustomerServiceStatusBadge.tsx";
import { customerServicePathOf } from "../services/customerServicePathOf.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the list of customer services: the name as a link to the
 * service, its slug, URL, status and the state of its manifest with the
 * reason when it is invalid or cannot be fetched.
 *
 * @returns The columns.
 */
export function useCustomerServiceColumns(): IDataTableColumn<ICustomerService>[] {
  const t = useRegistryText();
  return [
    {
      id: "name",
      header: t.fixed("columnName"),
      cell: (row) => (
        <Link asChild>
          <RouterLink to={customerServicePathOf(row.id)}>{row.name ?? row.slug}</RouterLink>
        </Link>
      ),
    },
    { id: "slug", skeleton: "code", header: t.fixed("columnSlug"), cell: (row) => <Code>{row.slug}</Code> },
    {
      id: "url",
      header: t.fixed("columnUrl"),
      cell: (row) => <TableCellText shouldTruncate title={row.url} />,
    },
    {
      id: "status",
      skeleton: "badge",
      header: t.fixed("columnStatus"),
      cell: (row) => <CustomerServiceStatusBadge status={row.status} />,
    },
    {
      id: "manifest",
      skeleton: "badge",
      header: t.fixed("columnManifest"),
      cell: (row) => <CustomerServiceManifestState service={row} />,
    },
  ];
}
