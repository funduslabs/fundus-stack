import { AuthLayout, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IStartupErrorPageProps } from "../interfaces/IStartupErrorPageProps.ts";

/**
 * What the host shows when it cannot start because the platform cannot be
 * read. Without a session it shows the sign-in instead.
 *
 * @param props The texts and what tries again.
 * @returns The page.
 */
export function StartupErrorPage({ i18n, onRetry }: IStartupErrorPageProps): JSX.Element {
  return (
    <AuthLayout
      title={i18n.fixed("startup.failedTitle")}
      description={i18n.fixed("startup.failedDescription")}
    >
      <Button variant="primary" className="w-full" onClick={onRetry}>
        {i18n.fixed("startup.retry")}
      </Button>
    </AuthLayout>
  );
}
