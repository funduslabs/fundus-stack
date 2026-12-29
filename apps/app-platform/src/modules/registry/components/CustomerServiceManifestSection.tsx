import { DescriptionList, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import { CustomerServiceManifestState } from "./CustomerServiceManifestState.tsx";

/**
 * The manifest the platform reads from a customer service: its state, why
 * it is invalid or cannot be fetched, and when it was last fetched. The
 * proxy reaches the service only once a valid manifest was read.
 *
 * @param props The service.
 * @returns The section.
 */
export function CustomerServiceManifestSection({ service }: ICustomerServiceProps): JSX.Element {
  const t = useRegistryText();
  const { language } = useHost().i18n;
  return (
    <PageSection title={t.fixed("manifestTitle")} description={t.fixed("manifestDescription")}>
      <DescriptionList
        items={[
          { term: t.fixed("manifestState"), details: <CustomerServiceManifestState service={service} /> },
          {
            term: t.fixed("manifestFetchedAt"),
            details: service.manifestFetchedAt
              ? formatDateTime(language, service.manifestFetchedAt)
              : t.fixed("manifestNeverFetched"),
          },
        ]}
      />
    </PageSection>
  );
}
