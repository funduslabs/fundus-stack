import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { SECRET_STATUS_BADGES } from "../constants/SECRET_STATUS_BADGES.ts";
import type { ISecretStatusBadgeProps } from "../interfaces/ISecretStatusBadgeProps.ts";

/**
 * The status of a secret reference as a badge with a dot.
 *
 * @param props See {@link ISecretStatusBadgeProps}.
 * @returns The badge, or nothing for `ok` and `unknown`.
 */
export function SecretStatusBadge({ status }: ISecretStatusBadgeProps): JSX.Element | null {
  const t = useUiTranslation();
  if (status === "ok" || status === "unknown") return null;
  const badge = SECRET_STATUS_BADGES[status];
  return (
    <Badge tone={badge.tone} hasDot>
      {t.fixed(badge.text)}
    </Badge>
  );
}
