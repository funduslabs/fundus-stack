import { SDK_VERSION } from "@fundusstack/module-sdk/host";
import { useHost } from "../../../hooks/useHost.ts";
import type { ISupportDetail } from "../interfaces/ISupportDetail.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * What the support needs to know about the installation and the browser; no
 * personal data.
 *
 * @returns The details, in the order the page lists them.
 */
export function useSupportDetails(): readonly ISupportDetail[] {
  const t = useRegistryText();
  const { session } = useHost();
  return [
    { key: "organization", term: t("supportOrganization"), details: session.tenant.name },
    { key: "address", term: t("supportAddress"), details: globalThis.location.host },
    { key: "version", term: t("supportVersion"), details: SDK_VERSION },
    { key: "browser", term: t("supportBrowser"), details: globalThis.navigator.userAgent },
  ];
}
