import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { useIdentityText } from "./useIdentityText.ts";

/**
 * The columns of the user's authenticator apps: name, status and last use.
 *
 * @returns The columns.
 */
export function useMfaFactorColumns(): readonly IDataTableColumn<IMfaFactor>[] {
  const t = useIdentityText();
  const { i18n } = useHost();
  return [
    {
      id: "name",
      header: t.fixed("appName"),
      cell: (factor) => <span className="font-medium">{factor.name}</span>,
    },
    {
      id: "status",
      skeleton: "badge",
      header: t.fixed("appStatus"),
      cell: (factor) => (
        <Badge tone={factor.status === "active" ? "success" : "neutral"}>
          {t.fixed(factor.status === "active" ? "appActive" : "appPending")}
        </Badge>
      ),
    },
    {
      id: "lastUsedAt",
      header: t.fixed("appLastUsed"),
      cell: (factor) => formatDateTime(i18n.language, factor.lastUsedAt),
    },
  ];
}
