import { Code, DescriptionList, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import { CustomerServiceStatusBadge } from "./CustomerServiceStatusBadge.tsx";

/**
 * The slug of a customer service, its address in the proxy, its URL, its status
 * and when it was registered and changed.
 *
 * @param props The service.
 * @returns The section.
 */
export function CustomerServiceOverview({ service }: ICustomerServiceProps): JSX.Element {
  const t = useRegistryText();
  const { language } = useHost().i18n;
  return (
    <PageSection title={t.fixed("overviewTitle")}>
      <DescriptionList
        items={[
          { term: t.fixed("columnSlug"), details: <Code>{service.slug}</Code> },
          { term: t.fixed("proxyAddress"), details: <Code>{`/api/${service.slug ?? ""}`}</Code> },
          { term: t.fixed("url"), details: <span className="break-all">{service.url}</span> },
          { term: t.fixed("columnStatus"), details: <CustomerServiceStatusBadge status={service.status} /> },
          { term: t.fixed("registeredAt"), details: formatDateTime(language, service.createdAt) },
          { term: t.fixed("changedAt"), details: formatDateTime(language, service.updatedAt) },
        ]}
      />
    </PageSection>
  );
}
