import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserStatusBadgeProps } from "../interfaces/IUserStatusBadgeProps.ts";
import { userStatusTone } from "../hooks/userStatusTone.ts";

/**
 * The status of a user: active or deactivated.
 *
 * @param props The status.
 * @returns The badge.
 */
export function UserStatusBadge({ status }: IUserStatusBadgeProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Badge tone={userStatusTone(status)} hasDot>
      {i18n.t(`users.statuses.${status ?? "active"}`)}
    </Badge>
  );
}
