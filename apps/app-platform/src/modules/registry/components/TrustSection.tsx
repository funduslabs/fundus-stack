import { PageSection } from "@fundusstack/ui";
import type { JSX } from "react";
import { useTrustText } from "../hooks/useTrustText.ts";

/**
 * What a server of a customer service or customer module trusts, and why
 * the authority of the organization alone.
 *
 * @returns The section.
 */
export function TrustSection(): JSX.Element {
  const t = useTrustText();
  return (
    <PageSection title={t("trustTitle")} description={t("trustIntro")}>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-fg-muted">
        <li>{t("trustServer")}</li>
        <li>{t("trustOthers")}</li>
        <li>{t("trustRotation")}</li>
        <li>{t("trustServerCertificate")}</li>
      </ul>
    </PageSection>
  );
}
