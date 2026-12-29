import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IUserStatusBadgeProps } from "../interfaces/IUserStatusBadgeProps.ts";
import { userStatusTone } from "../services/userStatusTone.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { USER_STATUS_TEXTS } from "../constants/USER_STATUS_TEXTS.ts";

/**
 * The status of a user: active or deactivated.
 *
 * @param props The status.
 * @returns The badge.
 */
export function UserStatusBadge({ status }: IUserStatusBadgeProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <Badge tone={userStatusTone(status)} hasDot>
      {t.fixed(USER_STATUS_TEXTS[status ?? "active"])}
    </Badge>
  );
}
