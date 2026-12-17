import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../hooks/useHost.ts";
import type { IServiceAccountProps } from "./IServiceAccountProps.ts";
import { SERVICE_ACCOUNT_STATUS_TONES } from "./SERVICE_ACCOUNT_STATUS_TONES.ts";
import { serviceAccountStatus } from "./serviceAccountStatus.ts";

/**
 * The status of a service account: active, suspended or expired.
 *
 * @param props The service account.
 * @returns The badge.
 */
export function ServiceAccountStatusBadge({ serviceAccount }: IServiceAccountProps): JSX.Element {
  const { i18n } = useHost();
  const status = serviceAccountStatus(serviceAccount);
  return (
    <Badge tone={SERVICE_ACCOUNT_STATUS_TONES[status]} hasDot>
      {i18n.t(`serviceAccounts.status.${status}`)}
    </Badge>
  );
}
