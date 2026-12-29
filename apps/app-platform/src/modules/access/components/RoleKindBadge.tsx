import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IRoleKindBadgeProps } from "../interfaces/IRoleKindBadgeProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Whether a role is built in (`owner`, `admin`, `member`) or custom.
 *
 * @param props The role.
 * @returns The badge.
 */
export function RoleKindBadge({ role }: IRoleKindBadgeProps): JSX.Element {
  const t = useAccessText();
  return role.builtIn == null ? (
    <Badge>{t.fixed("rolesCustom")}</Badge>
  ) : (
    <Badge tone="data">{t.fixed("rolesBuiltIn")}</Badge>
  );
}
