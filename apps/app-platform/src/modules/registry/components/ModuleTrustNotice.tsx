import { Alert, Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { CERTIFICATE_AUTHORITY_PATH } from "../../../constants/CERTIFICATE_AUTHORITY_PATH.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * Says that the server of a customer module must trust the organization's
 * certificate authority, since the module proxy fetches its files over
 * mutual TLS, and links to it.
 *
 * @returns The notice.
 */
export function ModuleTrustNotice(): JSX.Element {
  const t = useRegistryText();
  return (
    <Alert
      tone="info"
      title={t("modulesAuthorityTitle")}
      actions={
        <Link asChild>
          <RouterLink to={CERTIFICATE_AUTHORITY_PATH}>{t("authorityLink")}</RouterLink>
        </Link>
      }
    >
      {t("modulesAuthorityDescription")}
    </Alert>
  );
}
