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
    <PageSection title={t.fixed("authorityTrustTitle")} description={t.fixed("authorityTrustIntro")}>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-fg-muted">
        <li>{t.fixed("authorityTrustServer")}</li>
        <li>{t.fixed("authorityTrustOthers")}</li>
        <li>{t.fixed("authorityTrustRotation")}</li>
        <li>{t.fixed("authorityTrustServerCertificate")}</li>
      </ul>
    </PageSection>
  );
}
