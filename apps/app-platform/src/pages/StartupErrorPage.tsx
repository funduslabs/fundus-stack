import { AuthLayout, Button } from "@fundusstack/ui";
import type { HostI18n } from "../services/createHostI18n.ts";

export interface StartupErrorPageProps {
  readonly i18n: HostI18n;
  readonly onRetry: () => void;
}

/**
 * What the host shows when it cannot start because the platform cannot be
 * read. Without a session it shows the sign-in instead.
 */
export function StartupErrorPage({ i18n, onRetry }: StartupErrorPageProps) {
  return (
    <AuthLayout title={i18n.t("startup.failedTitle")} description={i18n.t("startup.failedDescription")}>
      <Button variant="primary" className="w-full" onClick={onRetry}>
        {i18n.t("startup.retry")}
      </Button>
    </AuthLayout>
  );
}
