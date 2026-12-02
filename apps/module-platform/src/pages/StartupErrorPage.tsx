import { AuthLayout, Button } from "@funduslabs/ui";
import type { HostI18n } from "../i18n/createHostI18n.ts";

export interface StartupErrorPageProps {
  readonly i18n: HostI18n;
  /** `signedOut` without a session, `failed` when the platform could not be read. */
  readonly kind: "signedOut" | "failed";
  readonly onRetry: () => void;
}

/**
 * What the host shows when it cannot start: without a session (the sign-in
 * screens come with their own pages) or when the platform cannot be read.
 */
export function StartupErrorPage({ i18n, kind, onRetry }: StartupErrorPageProps) {
  const signedOut = kind === "signedOut";
  return (
    <AuthLayout
      title={i18n.t(signedOut ? "startup.signedOutTitle" : "startup.failedTitle")}
      description={i18n.t(signedOut ? "startup.signedOutDescription" : "startup.failedDescription")}
    >
      <Button variant="primary" className="w-full" onClick={onRetry}>
        {i18n.t(signedOut ? "startup.signIn" : "startup.retry")}
      </Button>
    </AuthLayout>
  );
}
