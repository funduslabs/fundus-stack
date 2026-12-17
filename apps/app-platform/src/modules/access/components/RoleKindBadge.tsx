import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRoleKindBadgeProps } from "../interfaces/IRoleKindBadgeProps.ts";

/**
 * Whether a role is built in (`owner`, `admin`, `member`) or custom.
 *
 * @param props The role.
 * @returns The badge.
 */
export function RoleKindBadge({ role }: IRoleKindBadgeProps): JSX.Element {
  const { i18n } = useHost();
  return role.builtIn == null ? (
    <Badge>{i18n.t("orgAccess.roles.custom")}</Badge>
  ) : (
    <Badge tone="data">{i18n.t("orgAccess.roles.builtIn")}</Badge>
  );
}
