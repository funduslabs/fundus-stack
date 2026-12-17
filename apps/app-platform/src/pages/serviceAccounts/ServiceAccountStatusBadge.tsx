import type { ServiceAccount } from "@fundusstack/platform-sdk";
import { Badge } from "@fundusstack/ui";
import { useHost } from "../../providers/HostProvider.tsx";
import { serviceAccountStatus, STATUS_TONE } from "./serviceAccountStatus.ts";

/** The status of a service account: active, suspended or expired. */
export function ServiceAccountStatusBadge({ serviceAccount }: { serviceAccount: ServiceAccount }) {
  const { i18n } = useHost();
  const status = serviceAccountStatus(serviceAccount);
  return (
    <Badge tone={STATUS_TONE[status]} hasDot>
      {i18n.t(`serviceAccounts.status.${status}`)}
    </Badge>
  );
}
