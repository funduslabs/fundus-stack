import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IServiceAccountProps } from "../interfaces/IServiceAccountProps.ts";
import { SERVICE_ACCOUNT_STATUS_TONES } from "../constants/SERVICE_ACCOUNT_STATUS_TONES.ts";
import { serviceAccountStatus } from "../services/serviceAccountStatus.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { SERVICE_ACCOUNT_STATUS_TEXTS } from "../constants/SERVICE_ACCOUNT_STATUS_TEXTS.ts";

/**
 * The status of a service account: active, suspended or expired.
 *
 * @param props The service account.
 * @returns The badge.
 */
export function ServiceAccountStatusBadge({ serviceAccount }: IServiceAccountProps): JSX.Element {
  const t = useDirectoryText();
  const status = serviceAccountStatus(serviceAccount);
  return (
    <Badge tone={SERVICE_ACCOUNT_STATUS_TONES[status]} hasDot>
      {t.fixed(SERVICE_ACCOUNT_STATUS_TEXTS[status])}
    </Badge>
  );
}
