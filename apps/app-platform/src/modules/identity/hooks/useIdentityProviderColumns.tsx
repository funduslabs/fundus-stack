import type { IIdentityProvider } from "@fundusstack/platform-sdk";
import { type IDataTableColumn, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { IdentityProviderStatusBadge } from "../components/IdentityProviderStatusBadge.tsx";
import { identityProviderPathOf } from "../services/identityProviderPathOf.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";

/**
 * The columns of the list of identity providers: the name as a link to the
 * provider with its issuer, the client ID and the status. Never the secret.
 *
 * @returns The columns.
 */
export function useIdentityProviderColumns(): IDataTableColumn<IIdentityProvider>[] {
  const t = useIdentityProvidersText();
  return [
    {
      id: "name",
      skeleton: "text-with-description",
      header: t.fixed("columnsName"),
      cell: (row) => (
        <TableCellText
          shouldTruncate
          title={
            <Link asChild>
              <RouterLink to={identityProviderPathOf(row.id)}>{row.name}</RouterLink>
            </Link>
          }
          description={row.issuer}
        />
      ),
    },
    {
      id: "clientId",
      skeleton: "code",
      header: t.fixed("columnsClientId"),
      cell: (row) => <span className="break-all font-mono text-sm">{row.clientId}</span>,
    },
    {
      id: "status",
      skeleton: "badge",
      header: t.fixed("columnsStatus"),
      cell: (row) => <IdentityProviderStatusBadge provider={row} />,
    },
  ];
}
