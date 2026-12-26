import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { MfaFactorActions } from "../components/MfaFactorActions.tsx";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { isLastFactorLocked } from "../services/isLastFactorLocked.ts";
import { useIdentityText } from "./useIdentityText.ts";

/**
 * The columns of the user's authenticator apps: name, status, last use and actions.
 *
 * @param factors Every app of the user, to know the last active one.
 * @param isRequired MFA is required for this user, so the last active app stays.
 * @returns The columns.
 */
export function useMfaFactorColumns(
  factors: readonly IMfaFactor[],
  isRequired: boolean,
): readonly IDataTableColumn<IMfaFactor>[] {
  const t = useIdentityText();
  const { i18n } = useHost();
  return [
    {
      id: "name",
      header: t("appName"),
      cell: (factor) => <span className="font-medium">{factor.name}</span>,
    },
    {
      id: "status",
      header: t("appStatus"),
      cell: (factor) => (
        <Badge tone={factor.status === "active" ? "success" : "neutral"}>
          {t(factor.status === "active" ? "appActive" : "appPending")}
        </Badge>
      ),
    },
    {
      id: "lastUsedAt",
      header: t("appLastUsed"),
      cell: (factor) => formatDateTime(i18n.language, factor.lastUsedAt),
    },
    {
      id: "actions",
      header: <span className="sr-only">{t("actions")}</span>,
      align: "end",
      cell: (factor) => (
        <MfaFactorActions factor={factor} isLocked={isLastFactorLocked(factor, factors, isRequired)} />
      ),
    },
  ];
}
