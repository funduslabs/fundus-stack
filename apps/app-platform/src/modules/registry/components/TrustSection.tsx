import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * What a server of a customer service or customer module trusts, and why
 * the authority of the organization alone.
 *
 * @returns The section.
 */
export function TrustSection(): JSX.Element {
  const t = useRegistryText();
  return (
    <PageSection title={t("authorityTrustTitle")} description={t("authorityTrustIntro")}>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-fg-muted">
        <li>{t("authorityTrustServer")}</li>
        <li>{t("authorityTrustOthers")}</li>
        <li>{t("authorityTrustRotation")}</li>
        <li>{t("authorityTrustServerCertificate")}</li>
      </ul>
    </PageSection>
  );
}
