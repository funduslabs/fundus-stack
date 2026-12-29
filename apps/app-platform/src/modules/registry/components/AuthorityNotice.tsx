import { Alert, Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { CERTIFICATE_AUTHORITY_PATH } from "../../../constants/CERTIFICATE_AUTHORITY_PATH.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * Says that the servers of customer services trust the organization's
 * certificate authority, and links to it.
 *
 * @returns The notice.
 */
export function AuthorityNotice(): JSX.Element {
  const t = useRegistryText();
  return (
    <Alert
      tone="info"
      title={t.fixed("authorityTitle")}
      actions={
        <Link asChild>
          <RouterLink to={CERTIFICATE_AUTHORITY_PATH}>{t.fixed("authorityLink")}</RouterLink>
        </Link>
      }
    >
      {t.fixed("authorityDescription")}
    </Alert>
  );
}
